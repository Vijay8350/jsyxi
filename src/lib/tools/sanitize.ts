// Config sanitizer — the choke point that projects arbitrary stored or user-supplied widget config
// onto its Tool schema. renderWidget() runs it before every render (server + client) and the widget
// server actions run it before storing a draft or publishing. It COERCES, never rejects, so legacy
// drafts keep saving:
//   select  → value must be one of the options, else the field default
//   number  → coerced + clamped to min/max, else the default
//   toggle  → boolean ("true"/"false" accepted), else the default
//   color   → hex / rgb() / hsl() / named colour only, else the default
//   url/img → javascript:/vbscript:/data: schemes dropped
//   text…   → strings (and finite numbers/booleans) kept; objects/arrays/null → default
//   list    → array of plain objects, each item coerced field-by-field (missing item keys are left
//             missing so well-formed configs round-trip unchanged)
// Missing top-level keys get their schema default. Unknown keys are kept (renderers escape all
// output), except prototype-polluting names.
import type { FieldDef, ToolConfigSchema } from "./types";
import { defaultsFromSchema } from "./types";
import { toolByKey } from "./registry";

type Cfg = Record<string, unknown>;

const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOR_FN = /^(?:rgba?|hsla?)\(\s*[-+0-9.%\s,/a-z]*\)$/i;
const NAMED = /^[a-z]{3,24}$/i;

const isPlainObject = (v: unknown): v is Cfg => !!v && typeof v === "object" && !Array.isArray(v);
const clone = <T>(v: T): T => (v && typeof v === "object" ? (JSON.parse(JSON.stringify(v)) as T) : v);

export function isSafeColor(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const s = v.trim();
  if (s.length > 64) return false;
  if (HEX.test(s) || NAMED.test(s)) return true;
  // rgb()/hsl(): digits, separators and unit letters only (deg, turn, none…) — no quotes, parens or url().
  return COLOR_FN.test(s) && !/url|expression|var|calc/i.test(s);
}

function stripUnsafeScheme(s: string): string {
  const compact = s.replace(/[\u0000-\u0020\u007f-\u009f]/g, "").toLowerCase();
  return /^(javascript|vbscript|data):/.test(compact) ? "" : s;
}

function coerceField(f: FieldDef, value: unknown): unknown {
  switch (f.type) {
    case "select": {
      const s = typeof value === "string" || typeof value === "number" ? String(value) : null;
      const hit = s === null ? undefined : (f.options ?? []).find((o) => o.value === s);
      return hit ? hit.value : clone(f.default);
    }
    case "number": {
      let n: number;
      if (typeof value === "number") n = value;
      else if (typeof value === "string" && value.trim() !== "") n = parseFloat(value);
      else return clone(f.default);
      if (!Number.isFinite(n)) return clone(f.default);
      if (typeof f.min === "number" && n < f.min) n = f.min;
      if (typeof f.max === "number" && n > f.max) n = f.max;
      return n;
    }
    case "toggle":
      if (typeof value === "boolean") return value;
      if (value === "true") return true;
      if (value === "false") return false;
      return clone(f.default);
    case "color":
      return isSafeColor(value) ? value.trim() : clone(f.default);
    case "list":
      if (!Array.isArray(value)) return clone(f.default);
      return value.filter(isPlainObject).map((item) => sanitizeObject(f.itemFields ?? [], item, null));
    case "url":
    case "image":
      return typeof value === "string" ? stripUnsafeScheme(value) : clone(f.default);
    default: // text, textarea, tel, email, datetime
      if (typeof value === "string" || typeof value === "boolean") return value;
      if (typeof value === "number" && Number.isFinite(value)) return value;
      return clone(f.default);
  }
}

/** `defaults` null → leave missing keys missing (list items); otherwise fill from it. */
function sanitizeObject(fields: FieldDef[], input: Cfg, defaults: (() => Cfg) | null): Cfg {
  const out: Cfg = {};
  for (const k of Object.keys(input)) if (!BLOCKED_KEYS.has(k)) out[k] = input[k];
  let filled: Cfg | undefined;
  for (const f of fields) {
    if (BLOCKED_KEYS.has(f.key)) continue;
    const value = Object.prototype.hasOwnProperty.call(input, f.key) ? input[f.key] : undefined;
    if (value === undefined) {
      if (defaults) {
        filled ??= defaults();
        out[f.key] = clone(filled[f.key]);
      }
      continue;
    }
    out[f.key] = coerceField(f, value);
  }
  return out;
}

export function sanitizeWithSchema(schema: ToolConfigSchema, config: unknown): Cfg {
  return sanitizeObject(schema.fields, isPlainObject(config) ? config : {}, () => defaultsFromSchema(schema));
}

/** Sanitize a widget config against the Tool registry. Unknown tools get a shallow, key-filtered copy. */
export function sanitizeConfig(toolKey: string, config: unknown): Cfg {
  const def = toolByKey(toolKey);
  const input = isPlainObject(config) ? config : {};
  if (def) return sanitizeWithSchema(def.schema, input);
  const out: Cfg = {};
  for (const k of Object.keys(input)) if (!BLOCKED_KEYS.has(k)) out[k] = input[k];
  return out;
}
