"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Records clicks on the site's own phone (tel:) and WhatsApp (wa.me) links as click_phone /
 * click_whatsapp. Links inside live widget demos (.jw roots) are skipped: those belong to the
 * demo, not to jsyxi's contact details.
 */
export function ContactClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.closest(".jw")) return;
      const href = link.getAttribute("href") ?? "";
      const event = href.startsWith("tel:") ? "click_phone" : href.includes("wa.me/") ? "click_whatsapp" : null;
      if (!event) return;
      const area = link.closest("[data-track-area]")?.getAttribute("data-track-area") ?? (link.closest("footer") ? "footer" : "page");
      trackEvent(event, { link_area: area, page_path: window.location.pathname });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
