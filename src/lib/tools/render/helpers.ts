// Shared, dependency-free string helpers for the isomorphic renderers (render/index.ts and
// render/chatbot.ts). Every config value that reaches markup must pass through one of these:
// esc() for text/attributes, pick() for enums, col() for colours, num()/bool() for scalars,
// safeUrl()/linkAttrs()/cssUrl() for URLs.

export type RenderMode = "block" | "overlay";
export type RenderOpts = {
  id: string; // container element id → CSS scope root
  embedKey?: string;
  apiBase?: string;
  preview?: boolean;
  branding?: boolean;
};
export type RenderResult = { mode: RenderMode; html: string; css: string };
export type Cfg = Record<string, unknown>;

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: unknown): string => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

export const num = (v: unknown, d = 0): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : d;
};
export const bool = (v: unknown, d = false): boolean => (typeof v === "boolean" ? v : v === "true" ? true : v === "false" ? false : d);

/** Only #rgb / #rrggbb reach CSS (renderers append 2-digit alpha, so #rgb is expanded). */
export const col = (v: unknown, d: string): string => {
  const s = String(v ?? "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
  if (/^#[0-9a-fA-F]{3}$/.test(s)) return "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  return d;
};

/** Whitelist an enum-like value (select fields) before it reaches a class, style or data- attribute. */
export function pick<T extends string>(v: unknown, allowed: readonly T[], d: T): T {
  const s = typeof v === "string" || typeof v === "number" ? String(v) : "";
  return (allowed as readonly string[]).includes(s) ? (s as T) : d;
}

export const normalizedUrl = (v: unknown): string => {
  const s = String(v ?? "").trim();
  if (!s) return "#";
  if (/^(https?:|mailto:|tel:|\/|#|\?|\.\.?\/)/i.test(s)) return s;
  return `https://${s}`;
};
export const safeUrl = (v: unknown) => esc(normalizedUrl(v));
export const hasLink = (v: unknown) => normalizedUrl(v) !== "#";
export function linkAttrs(v: unknown) {
  const url = safeUrl(v);
  if (url === "#") return 'aria-disabled="true"';
  return url.startsWith("#") ? `href="${url}"` : `href="${url}" target="_blank" rel="noopener"`;
}

/** A URL for `url('…')` inside a double-quoted style attribute: no quote/paren/backslash can survive. */
export function cssUrl(v: unknown): string {
  let out = "";
  for (const ch of normalizedUrl(v)) {
    if (/[A-Za-z0-9\-._~:/?#[\]@!$&*+,;=%]/.test(ch)) out += ch;
    else {
      try { out += encodeURIComponent(ch); } catch { /* lone surrogate — drop */ }
    }
  }
  return esc(out);
}

export const arr = (v: unknown): Cfg[] => (Array.isArray(v) ? (v as Cfg[]).filter((x) => !!x && typeof x === "object") : []);

export const NEEDS_LINK_TITLE = "Add a link to show this button on your site";

/** A call-to-action link. Without a link it is hidden when published, and shown in the editor
 * preview with a dashed "needs link" outline so the difference is never a surprise. */
export function ctaLink(cls: string, url: unknown, label: unknown, preview: boolean | undefined, extra = ""): string {
  if (label === undefined || label === null || label === "") return "";
  const linked = hasLink(url);
  if (!linked && !preview) return "";
  const attrs = linked ? linkAttrs(url) : `aria-disabled="true" title="${NEEDS_LINK_TITLE}"`;
  return `<a class="${cls}${linked ? "" : " jw-needs-link"}" ${attrs}${extra}>${esc(label)}</a>`;
}

/**
 * Free-plan badge. rel="nofollow": Google's link-spam policy names links distributed through
 * widgets and asks for nofollow on them. The link points at the widget's own tool page with UTM
 * tags, so badge referrals show up in GA4 as utm_source=badge.
 */
export function brandingHtml(show: boolean, apiBase: string, toolKey?: string): string {
  if (!show) return "";
  const base = (apiBase || "https://jsyxi.com").replace(/\/+$/, "");
  const key = toolKey && /^[a-z0-9-]+$/.test(toolKey) ? toolKey : "";
  const href = `${base}${key ? `/tools/${key}` : "/"}?utm_source=badge&utm_medium=widget${key ? `&utm_campaign=${key}` : ""}`;
  return `<div class="jw-brand"><a href="${safeUrl(href)}" target="_blank" rel="nofollow noopener">Powered by <b>jsyxi</b></a></div>`;
}

/** Base rules every widget needs because host sites differ in box model / hidden styles. */
export function scopeBase(root: string, css: string): string {
  return `${root},${root} *,${root} *::before,${root} *::after{box-sizing:border-box}
    ${root} [hidden]{display:none!important}
    ${root} .jw{overflow-wrap:anywhere}
    ${root} .jw img{max-width:100%}
    ${root} .jw figure{margin:0}
    ${root} .jw-needs-link{outline:2px dashed #f59e0b!important;outline-offset:3px;cursor:help}
    ${root} .jw-sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
    ${css}`;
}
