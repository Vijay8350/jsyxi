// Shared Tool definition types (client-safe — no server imports).
// A Tool's `configSchema` (stored on E5) drives the generic builder form; renderers consume config.

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "color"
  | "select"
  | "toggle"
  | "url"
  | "tel"
  | "email"
  | "datetime"
  | "image"
  | "list";

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  group: string; // tab key
  default: unknown;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  itemFields?: FieldDef[]; // for type: "list"
  addLabel?: string;
  min?: number;
  max?: number;
};

export type TabDef = { key: string; label: string };

export type ToolConfigSchema = { tabs: TabDef[]; fields: FieldDef[] };

export type TemplateDef = {
  name: string;
  useCase?: string;
  industry?: string;
  preset: Record<string, unknown>;
};

export type ToolDef = {
  key: string;
  name: string;
  categorySlug: string;
  badges: string[];
  description: string;
  isAi: boolean;
  schema: ToolConfigSchema;
  defaultConfig: Record<string, unknown>;
  templates: TemplateDef[];
};

/** Seeded templates include a copy of the original sample events. Keep their dates current.
 * Custom templates and existing drafts retain the dates their owners selected.
 */
export function applyTemplate(schema: ToolConfigSchema, preset: Record<string, unknown>) {
  const defaults = defaultsFromSchema(schema);
  const config = { ...defaults, ...preset };
  const original = schema.fields.find(f => f.key === "events")?.default;
  const events = preset.events;
  if (Array.isArray(original) && Array.isArray(events) && events.length === original.length &&
      events.every((event, i) => event?.title === original[i].title && event?.date === original[i].date)) {
    config.events = events.map((event, i) => ({ ...event, date: (defaults.events as {date:string}[])[i].date }));
  }
  return config;
}

/** Build a defaultConfig object from a schema's field defaults. */
export function defaultsFromSchema(schema: ToolConfigSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of schema.fields) {
    // Only adjust new sample events, never dates from an existing widget.
    out[f.key] = f.key === "events" && Array.isArray(f.default)
      ? f.default.map((event, i) => ({
          ...event, date: new Date(Date.now() + (i + 1) * 7 * 86400000).toISOString().slice(0, 10),
        }))
      : f.default;
  }
  return out;
}
