"use client";

import { useEffect } from "react";

const ROOT_ID = "jw-site-assistant";

type ChatWindow = Window & { __jsyxiChatInit?: (el: HTMLElement) => void };

// Renders the AI Assistant chatbot as a floating bubble on every marketing page.
// It mounts directly onto <body> (not inside the layout tree) so its fixed
// positioning can never be trapped by a transformed ancestor, and points its chat
// at the same-origin /api/assistant route.
// Perf: loads only the chatbot renderer + chatbot runtime (not the whole widget engine/registry),
// once the browser is idle after load.
export function SiteAssistant() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const w = window as ChatWindow;
    async function mount() {
      const [{ renderChatbotWidget }, { CHATBOT_RUNTIME_JS }, { SITE_ASSISTANT_CONFIG }] = await Promise.all([
        import("@/lib/tools/render/chatbot"), import("@/lib/tools/render/chatbot-runtime"), import("@/lib/site-assistant"),
      ]);
      if (cancelled || document.getElementById(ROOT_ID)) return;

      const { html, css } = renderChatbotWidget(SITE_ASSISTANT_CONFIG as unknown as Record<string, unknown>, {
        id: ROOT_ID,
        apiBase: "",
        branding: false,
      });

      const style = document.createElement("style");
      style.setAttribute("data-jw-site-assistant", "1");
      style.textContent = css;
      document.head.appendChild(style);

      const root = document.createElement("div");
      root.id = ROOT_ID;
      // Markup comes from our own renderer (every value escaped); only the endpoint is swapped.
      root.innerHTML = html.replace('data-endpoint=""', 'data-endpoint="/api/assistant"');
      document.body.appendChild(root);

      if (!w.__jsyxiChatInit) {
        const s = document.createElement("script");
        s.textContent = CHATBOT_RUNTIME_JS;
        document.body.appendChild(s);
      }
      w.__jsyxiChatInit?.(root);
      cleanup = () => { root.remove(); style.remove(); };
    }
    const start = () => { void mount().catch(() => console.warn("Chat unavailable")); };
    const hasIdle = typeof window.requestIdleCallback === "function";
    let idle: number | undefined;
    const timer = window.setTimeout(() => {
      if (hasIdle) idle = window.requestIdleCallback(start, { timeout: 2500 });
      else start();
    }, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idle !== undefined && hasIdle) window.cancelIdleCallback(idle);
      cleanup?.();
    };
  }, []);

  return null;
}
