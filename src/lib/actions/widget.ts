"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireWorkspaceContext, type WorkspaceContext } from "@/lib/auth/current-user";
import { workspaceCan } from "@/lib/permissions";
import { parseDemo } from "@/lib/demo";
import { newEmbedKey } from "@/lib/ids";
import { toolByKey } from "@/lib/tools/registry";
import { sanitizeConfig, sanitizeWithSchema } from "@/lib/tools/sanitize";
import { applyTemplate, defaultsFromSchema } from "@/lib/tools/types";
import { activeWidgetCount } from "@/lib/metering";
import { writeAudit } from "@/lib/audit";
import { normalizeHost } from "@/lib/utils";
import { widgetCreateSchema, widgetRenameSchema, fieldErrors } from "@/lib/validation";
import { fail, type ActionState } from "@/lib/actions/result";
import { isUnlimitedWidgets } from "@/lib/plan-limits";
import type { Widget } from "@/generated/prisma";

async function loadOwnWidget(widgetId: string): Promise<{ ctx: WorkspaceContext; widget: Widget }> {
  const ctx = await requireWorkspaceContext();
  const widget = await prisma.widget.findUnique({ where: { id: widgetId } });
  if (!widget || widget.workspaceId !== ctx.workspace.id) redirect("/app/widgets");
  return { ctx, widget: widget! };
}

function auditActor(ctx: WorkspaceContext) {
  return { type: "user" as const, id: ctx.user.id, label: `${ctx.user.name} <${ctx.user.email}>` };
}

// ── Create ───────────────────────────────────────────────────────────────────
export async function createWidgetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ctx = await requireWorkspaceContext();
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.write")) return fail("You don't have permission to create widgets.");

  const parsed = widgetCreateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Please fix the errors below.", fieldErrors(parsed.error));
  const { toolKey, name, templateId } = parsed.data;

  const tool = await prisma.tool.findUnique({ where: { key: toolKey } });
  const def = toolByKey(toolKey);
  if (!tool || !def || tool.status !== "published") return fail("That tool isn't available.");

  // INV-5: Single-App workspaces may only create widgets of their chosen tool.
  if (ctx.workspace.purchaseMode === "single_app" && ctx.workspace.singleAppToolId && ctx.workspace.singleAppToolId !== tool.id) {
    return fail("Your plan only allows one tool type. Contact us to switch tools.");
  }

  let config = defaultsFromSchema(def.schema);
  const raw = formData.get("demoConfig");
  if (typeof raw === "string" && !templateId) {
    const demo = parseDemo(def.schema, raw);
    if (!demo) return fail("Unable to restore this demo. Reopen the demo or choose another starting point.");
    config = demo;
  } else if (templateId) {
    const tpl = await prisma.template.findUnique({ where: { id: templateId } });
    if (tpl && tpl.status === "published" && tpl.toolId === tool.id) config = applyTemplate(def.schema, tpl.presetConfig as Record<string, unknown>);
  }

  const widget = await prisma.widget.create({
    data: {
      workspaceId: ctx.workspace.id,
      toolId: tool.id,
      name,
      embedKey: newEmbedKey(),
      draftConfig: sanitizeWithSchema(def.schema, config) as object,
      lifecycleState: "draft",
      configVersion: 1,
    },
  });
  await writeAudit({ actor: auditActor(ctx), action: "widget.create", objectType: "Widget", objectId: widget.id, summary: `Created widget "${name}" (${tool.name})` });
  redirect(`/app/widgets/${widget.id}`);
}

/** Report counted traffic since the latest publication, without fetching customer URLs. */
export async function checkInstallationAction(widgetId: string) {
  const { widget } = await loadOwnWidget(widgetId);
  if (!widget.publishedAt || widget.lifecycleState !== "published_active") return false;
  const event = await prisma.viewEventRaw.findFirst({
    where: { widgetId, occurredAt: { gte: widget.publishedAt } },
    select: { id: true },
  });
  return Boolean(event);
}

// ── Autosave draft (optimistic concurrency INV-12) ───────────────────────────
export type SaveDraftResult = { ok: boolean; configVersion?: number; conflict?: boolean; error?: string };

export async function saveDraftAction(input: {
  widgetId: string;
  config: Record<string, unknown>;
  name?: string;
  configVersion: number;
}): Promise<SaveDraftResult> {
  const { ctx, widget } = await loadOwnWidget(input.widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.write")) return { ok: false, error: "No permission" };
  if (widget.lifecycleState === "purged" || widget.lifecycleState === "soft_deleted") return { ok: false, error: "Widget unavailable" };
  if (widget.configVersion !== input.configVersion) return { ok: false, conflict: true, configVersion: widget.configVersion };

  if (input.name !== undefined && !widgetRenameSchema.safeParse({ widgetId: widget.id, name: input.name }).success) {
    return { ok: false, error: "Enter a valid widget name." };
  }
  // Never store client config verbatim: coerce it onto the tool schema (select values, numbers,
  // colours, URL schemes…). Coerce rather than reject so legacy drafts keep saving.
  const tool = await prisma.tool.findUnique({ where: { id: widget.toolId }, select: { key: true } });
  if (!tool) return { ok: false, error: "Widget unavailable" };
  const config = sanitizeConfig(tool.key, input.config);
  const updated = await prisma.widget.updateMany({
    where: { id: widget.id, configVersion: input.configVersion, lifecycleState: { notIn: ["purged", "soft_deleted"] } },
    data: {
      draftConfig: config as object,
      name: input.name?.trim() || widget.name,
      configVersion: { increment: 1 },
    },
  });
  return updated.count === 1
    ? { ok: true, configVersion: input.configVersion + 1 }
    : { ok: false, conflict: true };
}

// ── Publish (INV-2/3/4 + audit INV-11) ───────────────────────────────────────
export async function publishWidgetAction(widgetId: string, expectedVersion: number): Promise<ActionState> {
  const { ctx, widget } = await loadOwnWidget(widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.publish")) return fail("You don't have permission to publish.");

  if (widget.configVersion !== expectedVersion) return fail("The draft has changed. Reload before publishing.");
  if (widget.lifecycleState === "soft_deleted" || widget.lifecycleState === "purged") return fail("Widget unavailable.");
  const tool = await prisma.tool.findUniqueOrThrow({ where: { id: widget.toolId }, select: { key: true } });
  // Publish the schema-coerced draft (covers drafts stored before saves were sanitized).
  const draft = sanitizeConfig(tool.key, widget.draftConfig);
  if (tool.key === "whatsapp" && !/^[1-9]\d{6,14}$/.test(String(draft.phone ?? "").replace(/[^0-9]/g, ""))) {
    return fail("Enter your WhatsApp number with its country code before publishing.");
  }
  if (tool.key === "countdown" && (typeof draft.endAt !== "string" || !(Date.parse(draft.endAt) > Date.now()))) {
    return fail("Set a future end date and time before publishing.");
  }
  if (tool.key === "form") {
    const fields = Array.isArray(draft.fields) ? draft.fields : [];
    const names = fields.map(field => String(field?.name ?? "").trim());
    if (!names.length || names.includes("") || new Set(names).size !== names.length) {
      return fail("Give each form field a unique name before publishing.");
    }
    if (draft.captureAsLead !== false && !fields.some(field => field.name === "email" || field.type === "email")) {
      return fail("Add an email field to save form submissions as leads.");
    }
  }
  const willBecomeActive = widget.lifecycleState !== "published_active";
  if (willBecomeActive) {
    const active = await activeWidgetCount(ctx.workspace.id);
    if (active >= ctx.plan.maxWidgets) {
      return fail(
        isUnlimitedWidgets(ctx.plan.maxWidgets)
          ? `You've reached the fair-use limit of ${ctx.plan.maxWidgets.toLocaleString("en-IN")} live widgets. Contact support to raise it.`
          : `Your ${ctx.plan.name} plan allows ${ctx.plan.maxWidgets} live widget${ctx.plan.maxWidgets === 1 ? "" : "s"}. Unpublish another, or upgrade for unlimited widgets.`,
      );
    }
  }

  const publication = await prisma.widget.updateMany({
    where: { id: widget.id, configVersion: expectedVersion, lifecycleState: widget.lifecycleState },
    data: {
      publishedConfig: draft as object,
      lifecycleState: "published_active",
      publishedAt: new Date(),
    },
  });
  if (!publication.count) return fail("The widget changed while publishing. Reload and try again.");
  await writeAudit({ actor: auditActor(ctx), action: "widget.publish", objectType: "Widget", objectId: widget.id, summary: `Published "${widget.name}"` });
  revalidatePath(`/app/widgets/${widget.id}`);
  return { ok: true, message: "Published — your changes are live." };
}

export async function unpublishWidgetAction(widgetId: string): Promise<ActionState> {
  const { ctx, widget } = await loadOwnWidget(widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.publish")) return fail("No permission.");
  await prisma.widget.update({ where: { id: widget.id }, data: { lifecycleState: "unpublished" } });
  await writeAudit({ actor: auditActor(ctx), action: "widget.unpublish", objectType: "Widget", objectId: widget.id, summary: `Unpublished "${widget.name}"` });
  revalidatePath(`/app/widgets/${widget.id}`);
  return { ok: true, message: "Widget unpublished." };
}

export async function softDeleteWidgetAction(widgetId: string): Promise<ActionState> {
  const { ctx, widget } = await loadOwnWidget(widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.delete")) return fail("No permission.");
  await prisma.widget.update({ where: { id: widget.id }, data: { lifecycleState: "soft_deleted", deletedAt: new Date() } });
  await writeAudit({ actor: auditActor(ctx), action: "widget.delete", objectType: "Widget", objectId: widget.id, summary: `Moved "${widget.name}" to trash` });
  redirect("/app/widgets");
}

export async function restoreWidgetAction(widgetId: string): Promise<ActionState> {
  const { ctx, widget } = await loadOwnWidget(widgetId);
  const restoreTo = widget.publishedConfig ? "unpublished" : "draft";
  await prisma.widget.update({ where: { id: widget.id }, data: { lifecycleState: restoreTo, deletedAt: null } });
  await writeAudit({ actor: auditActor(ctx), action: "widget.restore", objectType: "Widget", objectId: widget.id, summary: `Restored "${widget.name}"` });
  revalidatePath("/app/widgets");
  return { ok: true, message: "Widget restored." };
}

export async function renameWidgetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = widgetRenameSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Enter a valid name.", fieldErrors(parsed.error));
  const { ctx, widget } = await loadOwnWidget(parsed.data.widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.write")) return fail("No permission.");
  await prisma.widget.update({ where: { id: widget.id }, data: { name: parsed.data.name, configVersion: { increment: 1 } } });
  revalidatePath(`/app/widgets/${widget.id}`);
  return { ok: true, message: "Renamed." };
}

export async function updateAllowedDomainsAction(widgetId: string, domainsRaw: string): Promise<ActionState> {
  const { ctx, widget } = await loadOwnWidget(widgetId);
  if (!workspaceCan(ctx.membership.workspaceRole, "widget.write")) return fail("No permission.");
  const domains = Array.from(
    new Set(
      domainsRaw
        .split(/[\n,]+/)
        .map((d) => normalizeHost(d))
        .filter(Boolean),
    ),
  );
  await prisma.widget.update({ where: { id: widget.id }, data: { allowedDomains: domains } });
  await writeAudit({ actor: auditActor(ctx), action: "widget.domains", objectType: "Widget", objectId: widget.id, summary: `Updated allowed domains (${domains.length || "any"})` });
  revalidatePath(`/app/widgets/${widget.id}`);
  return { ok: true, message: domains.length ? `Restricted to ${domains.length} domain(s).` : "Allowed on any domain." };
}
