"use client";

import { demoKey, parseDemo, readDemo } from "@/lib/demo";
import { useEffect, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import type { ToolConfigSchema, FieldDef } from "@/lib/tools/types";
import { applyTemplate, defaultsFromSchema } from "@/lib/tools/types";
import { PreviewPane } from "@/components/builder/preview-pane";
import { FieldControl, ListEditor } from "@/components/builder/fields";
import { Button, ButtonLink } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ToolDemo({ toolKey, schema, templates }: { templates: { name: string; preset: Record<string, unknown> }[]; toolKey: string; schema: ToolConfigSchema }) {
  const storageKey = demoKey(toolKey);
  const [preview, setPreview] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [config, setConfig] = useState<Record<string, unknown>>(() => defaultsFromSchema(schema));
  // Only offer tabs that actually contain options (several tools have none for Layout/Behaviour).
  const tabs = schema.tabs.filter((t) => schema.fields.some((f) => f.group === t.key));
  const [activeTab, setActiveTab] = useState<string>(tabs[0]?.key ?? schema.tabs[0]?.key ?? "content");

  useEffect(() => {
    const raw = readDemo(toolKey);
    if (!raw) return;
    const saved = parseDemo(schema, raw);
    let active = true;
    queueMicrotask(() => {
      if (active && saved) setConfig(saved);
      if (active && !saved) setStorageError(true);
    });
    return () => { active = false; };
  }, [toolKey, schema]);

  function update(next: Record<string, unknown> | null) {
    setConfig(next ?? defaultsFromSchema(schema));
    try {
      if (next) {
        const raw = JSON.stringify(next);
        if (raw.length > 200_000) throw Error("Demo too large");
        localStorage.setItem(storageKey, raw);
      } else localStorage.removeItem(storageKey);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  const setField = (key: string, value: unknown) => update({ ...config, [key]: value });
  const tabFields = schema.fields.filter((f) => f.group === activeTab);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 lg:col-span-2">
        {templates.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Apply a template">
            <span className="mr-1 text-sm font-medium">Try a template</span>
            {templates.map(t => <button type="button" key={t.name}
              className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm text-brand-800 hover:bg-brand-50"
              onClick={() => update(applyTemplate(schema, t.preset))}>{t.name}</button>)}
          </div>
        )}
        {storageError && <p role="alert" className="text-sm text-amber-800">These edits could not be saved. Enable browser storage or reset the demo before continuing.</p>}
      </div>
      <button type="button" className="sticky top-20 z-10 rounded-xl bg-brand-800 p-3 text-sm font-semibold text-white shadow-lg lg:hidden"
        onClick={() => setPreview(!preview)}>{preview ? "Back to settings" : "Show live preview"}</button>
      {/* Controls */}
      <div className={cn("rounded-2xl border border-line bg-white shadow-sm lg:block", preview && "hidden")}>
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex flex-wrap gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={activeTab === t.key}
                onClick={() => setActiveTab(t.key)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  activeTab === t.key ? "bg-brand-600 text-white" : "text-slate-500 hover:bg-slate-100",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={() => update(null)} aria-label="Reset demo" title="Reset demo">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <div className="max-h-[460px] space-y-4 overflow-y-auto p-5">
          {tabFields.length === 0 && <p className="text-sm text-slate-400">No options in this tab.</p>}
          {tabFields.map((field: FieldDef) => (
            <div key={field.key}>
              <Label htmlFor={field.type === "list" ? undefined : "field-" + field.key} className="mb-1">{field.label}</Label>
              {field.type === "list" ? (
                <ListEditor field={field} value={config[field.key]} onChange={(v) => setField(field.key, v)} />
              ) : (
                <FieldControl field={field} value={config[field.key]} onChange={(v) => setField(field.key, v)} />
              )}
              {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Preview + CTA */}
      <div className={cn("space-y-4 lg:block", !preview && "hidden")}>
        <PreviewPane toolKey={toolKey} config={config} />
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5 text-center">
          <p className="font-semibold text-ink">Like what you see?</p>
          <p className="mt-1 text-sm text-slate-600">
            Continue on this device to open your demo in the builder and get your embed code.
          </p>
          <ButtonLink href={"/signup?tool=" + encodeURIComponent(toolKey)} className="mt-4">
            Sign up to publish &amp; embed <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
