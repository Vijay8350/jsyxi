import { resolveEmbed } from "@/lib/embed";
import { buildWidgetDocument, makeNonce } from "@/lib/tools/render/document";

// Standalone render of a published widget (testing / iframe target). No metering here —
// views are counted via the loader beacon on real third-party pages (F-VIEW).
const EMPTY = `<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>`;

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const resolved = await resolveEmbed(key);
  // Per-response nonce: only the widget runtime script may run on this jsyxi.com page, so even a
  // rendering bug could not execute injected markup with a visitor's jsyxi session.
  const nonce = makeNonce();
  const body = resolved
    ? buildWidgetDocument(resolved.tool.key, resolved.config, {
        embedKey: resolved.widget.embedKey,
        apiBase: process.env.APP_URL ?? "",
        branding: resolved.brandingShown,
        nonce,
      })
    : EMPTY; // INV-2: silent empty when not live

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Customers frame this page from any site (`frame-ancestors *`; "X-Frame-Options: ALLOWALL"
      // is not a valid value). Scripts: the nonce-carrying runtime only.
      "Content-Security-Policy": `frame-ancestors *; script-src 'nonce-${nonce}'; object-src 'none'; base-uri 'none'`,
      "Cache-Control": "private, no-store",
    },
  });
}
