import Link from "next/link";
import { DateTime } from "luxon";
import { AlertTriangle, CirclePause } from "lucide-react";
import { requireWorkspaceContext, listUserWorkspaces } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { getWorkspaceUsage } from "@/lib/metering";
import { AppShell } from "@/components/app/app-shell";
import { SidebarNav, WorkspaceSwitcher, UserMenu } from "@/components/app/app-nav";
import { ButtonLink } from "@/components/ui/button";
import { GoogleTag } from "@/components/analytics/google-tag";
import { SignupTracker } from "@/components/analytics/signup-tracker";
import type { UsageSummary } from "@/lib/metering";
import type { Metadata } from "next";

// The customer panel is private: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireWorkspaceContext();
  const [wsList, unread, usage] = await Promise.all([
    listUserWorkspaces(ctx.user.id),
    prisma.notification.count({ where: { recipientUserId: ctx.user.id, readAt: null } }),
    getWorkspaceUsage(ctx.workspace.id),
  ]);

  const workspaces = wsList.map((w) => ({ id: w.workspace.id, name: w.workspace.name, planName: w.workspace.plan.name }));
  const current = { id: ctx.workspace.id, name: ctx.workspace.name, planName: ctx.plan.name };

  const sidebar = (
    <div className="flex h-full flex-col">
      <WorkspaceSwitcher workspaces={workspaces} current={current} />
      <div className="mt-4 flex-1">
        <SidebarNav unread={unread} />
      </div>
      {ctx.plan.isFree && (
        <div className="m-3 rounded-xl border border-brand-100 bg-brand-50 p-4">
          <p className="text-sm font-semibold text-brand-800">On the Free plan</p>
          <p className="mt-1 text-xs text-brand-700">Remove branding, get unlimited widgets and more monthly views.</p>
          <ButtonLink href="/app/subscription" size="sm" className="mt-3 w-full">Upgrade</ButtonLink>
        </div>
      )}
    </div>
  );

  return (
    <AppShell sidebar={sidebar} headerRight={<UserMenu name={ctx.user.name} email={ctx.user.email} />}>
      <UsageNotice usage={usage} timezone={ctx.workspace.timezone} />
      {children}
      <GoogleTag />
      <SignupTracker />
    </AppShell>
  );
}

const n = (v: number) => v.toLocaleString("en-IN");

/**
 * Usage banner (F-LIMIT): paused widgets, over the monthly views, or nearing the Free plan's pause.
 * Paid plans pause at 3× their views, so "nearing" only ever shows before a Free-plan pause.
 */
function UsageNotice({ usage, timezone }: { usage: UsageSummary; timezone: string }) {
  const resumeOn = DateTime.fromJSDate(usage.periodEnd, { zone: timezone }).toFormat("d LLL yyyy");
  const pauseAt = usage.pauseAt;
  let tone: "rose" | "amber" = "amber";
  let message: React.ReactNode;
  if (usage.paused) {
    tone = "rose";
    message = (
      <>
        Your widgets are <strong>paused</strong>: they&apos;ve had <strong>{n(usage.used)}</strong> views this period
        {pauseAt === usage.limit ? <> (your plan includes {n(usage.limit)})</> : <>, 3× your plan&apos;s {n(usage.limit)}</>}.
        They show again on <strong>{resumeOn}</strong>, or as soon as you upgrade.
      </>
    );
  } else if (usage.overLimit) {
    message = (
      <>
        You&apos;ve used <strong>{n(usage.used)}</strong> of your <strong>{n(usage.limit)}</strong> monthly views. Your
        widgets keep running with the jsyxi badge
        {pauseAt !== null && <>, and pause if they reach {n(pauseAt)} views before {resumeOn}</>}. Upgrade for more headroom.
      </>
    );
  } else if (pauseAt !== null && usage.used >= pauseAt * 0.8) {
    message = (
      <>
        You&apos;ve used <strong>{n(usage.used)}</strong> of your <strong>{n(usage.limit)}</strong> monthly views. At{" "}
        {n(pauseAt)} your widgets pause until {resumeOn}. Upgrade to keep them running.
      </>
    );
  } else {
    return null;
  }
  const Icon = usage.paused ? CirclePause : AlertTriangle;
  return (
    <div
      role="status"
      className={
        tone === "rose"
          ? "mb-6 flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center"
          : "mb-6 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center"
      }
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="flex-1">{message}</span>
      <Link href="/app/subscription" className="font-semibold underline">View plans</Link>
    </div>
  );
}
