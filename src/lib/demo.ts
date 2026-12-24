import type { FieldDef, ToolConfigSchema } from "./tools/types";

export const demoKey = (key: string) => "jsyxi_demo_" + key;

export function readDemo(key: string) {
  try {
    return localStorage.getItem(demoKey(key));
  } catch {
    return null;
  }
}

// Project browser data onto the current schema, including nested list items.
function fieldsFor(fields: FieldDef[], input: unknown, fillDefaults = true): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Invalid fields");
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    const value = (input as Record<string, unknown>)[field.key];
    if (value === undefined) {
      if (fillDefaults) result[field.key] = field.default;
    } else if (field.type === "list") {
      if (!Array.isArray(value)) throw Error("Invalid list");
      result[field.key] = value.map(item => fieldsFor(field.itemFields ?? [], item, false));
    } else if (field.type === "toggle" ? typeof value === "boolean" :
      field.type === "number" ? (Number.isFinite(value) || value === "") :
      typeof value === "string" || (field.type === "select" && typeof value === "number")) {
      result[field.key] = value;
    } else {
      throw Error("Invalid field");
    }
  }
  return result;
}

export function parseDemo(schema: ToolConfigSchema, raw: string) {
  if (!raw || raw.length > 200_000) return null;
  try {
    return fieldsFor(schema.fields, JSON.parse(raw));
  } catch {
    return null;
  }
}
