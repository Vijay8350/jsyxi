"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { buildWidgetDocument, makeNonce } from "@/lib/tools/render/document";
import { cn } from "@/lib/utils";

// The srcdoc preview runs widget markup + runtime, so it gets an opaque origin (no
// allow-same-origin): even a renderer bug could not reach jsyxi.com cookies, DOM or server actions.
// Exception: the Video tool — YouTube/Vimeo players nested in an opaque-origin frame render a black
// box (they inherit the sandbox), so that preview keeps allow-same-origin. Its markup only carries
// regex-extracted player ids plus escaped text/URLs. A dedicated preview origin would remove the need.
const SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
const SANDBOX_THIRD_PARTY_PLAYER = SANDBOX + " allow-same-origin";

const noopSubscribe = () => () => {};

export function PreviewPane({ toolKey, config }: { toolKey: string; config: Record<string, unknown> }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  // The document is built on the client only: it carries a fresh CSP nonce per render (the srcdoc
  // pins script-src to the runtime, defence in depth), which must not be part of the SSR markup.
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const srcDoc = useMemo(
    () => (isClient ? buildWidgetDocument(toolKey, config, { preview: true, branding: false, nonce: makeNonce() }) : undefined),
    [isClient, toolKey, config],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-md motion-reduce:transition-none">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="text-sm font-medium text-slate-600">Live preview</span>
        <div className="flex rounded-lg border border-line bg-slate-50/70 p-0.5" role="group" aria-label="Preview device">
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            aria-label="Desktop preview"
            aria-pressed={device === "desktop"}
            className={cn(
              "flex h-7 w-8 items-center justify-center rounded-md transition-[color,background-color,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 motion-reduce:transition-none",
              device === "desktop"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-500 hover:bg-white hover:text-brand-700",
            )}
          >
            <Monitor className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            aria-label="Mobile preview"
            aria-pressed={device === "mobile"}
            className={cn(
              "flex h-7 w-8 items-center justify-center rounded-md transition-[color,background-color,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 motion-reduce:transition-none",
              device === "mobile"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-500 hover:bg-white hover:text-brand-700",
            )}
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex justify-center bg-[repeating-conic-gradient(#f1f5f9_0%_25%,#fff_0%_50%)] bg-[length:20px_20px] p-4">
        <iframe
          title="Widget preview"
          srcDoc={srcDoc}
          sandbox={toolKey === "video" ? SANDBOX_THIRD_PARTY_PLAYER : SANDBOX}
          allow="clipboard-write; autoplay; encrypted-media; picture-in-picture; fullscreen"
          className={cn(
            "h-[460px] w-full rounded-lg border border-line bg-white transition-[max-width,box-shadow] duration-300 ease-out motion-reduce:transition-none",
            device === "mobile" ? "max-w-[390px] shadow-xl shadow-slate-900/10" : "max-w-full shadow-sm",
          )}
        />
      </div>
    </div>
  );
}
