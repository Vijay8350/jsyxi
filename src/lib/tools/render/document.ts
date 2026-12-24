import { renderWidget, type RenderOpts } from "./index";
import { EMBED_RUNTIME_JS } from "./runtime";

const ROOT_ID = "jw-root";

/** JSON safe to inline in a <script> element (no "</script>" or "<!--" break-out). */
const scriptJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

export type WidgetDocumentOpts = Partial<RenderOpts> & {
  /** When set, the runtime <script> carries this nonce and the document pins a CSP
   * (`script-src 'nonce-…'`) so no other script — including inline event-handler attributes —
   * can run even if markup were ever injected. Use a fresh random value per response/render;
   * a server sending its own CSP header should use the same nonce. */
  nonce?: string;
};

/** A random CSP nonce (base36, no characters that need escaping). */
export function makeNonce(): string {
  let s = "";
  for (let i = 0; i < 4; i++) s += Math.random().toString(36).slice(2, 10);
  return s;
}

/** A full standalone HTML document for the widget (iframe srcdoc / /e page / preview). */
export function buildWidgetDocument(toolKey: string, config: Record<string, unknown>, opts: WidgetDocumentOpts = {}): string {
  const { nonce: rawNonce, ...renderOpts } = opts;
  const nonce = rawNonce && /^[A-Za-z0-9+/=_-]{8,128}$/.test(rawNonce) ? rawNonce : "";
  const o: RenderOpts = { id: ROOT_ID, preview: false, branding: false, ...renderOpts };
  const { html, css, mode } = renderWidget(toolKey, config, o);
  const bodyPad = mode === "overlay" ? "0" : "16px";
  const csp = nonce
    ? `\n<meta http-equiv="Content-Security-Policy" content="script-src 'nonce-${nonce}'; object-src 'none'; base-uri 'none'"/>`
    : "";
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"/>${csp}
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<style>
  *,*::before,*::after{box-sizing:border-box}
  html,body{margin:0}
  body{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;padding:${bodyPad};background:transparent;color:#0f172a}
  ${css}
</style>
</head><body>
<div id="${ROOT_ID}" class="jsyxi-scope">${html}</div>
<script${nonce ? ` nonce="${nonce}"` : ""}>${EMBED_RUNTIME_JS}
window.__jsyxiInit(document.getElementById('${ROOT_ID}'), ${scriptJson(toolKey)}, ${scriptJson({ preview: !!o.preview })});
</script>
</body></html>`;
}

export { ROOT_ID };
