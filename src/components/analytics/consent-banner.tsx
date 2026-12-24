"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  type ConsentChoice,
} from "@/components/analytics/consent";

type Gtag = (...args: unknown[]) => void;

// Server render and hydration use this snapshot, so the banner is never in the
// server HTML and the first client render always matches it. It appears right
// after hydration, as a fixed overlay (no layout shift).
const SERVER_SNAPSHOT = "pending";
const NO_CHOICE = "";
const UNAVAILABLE = "unavailable";

// Fallback for browsers that can read but not write storage, so a click still
// dismisses the banner for this page session.
let sessionChoice: ConsentChoice | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
  };
}

function readChoice(): string {
  if (sessionChoice) return sessionChoice;
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? NO_CHOICE;
  } catch {
    // Storage blocked: a choice could not persist, and the tag treats it as denied.
    return UNAVAILABLE;
  }
}

function saveChoice(choice: ConsentChoice) {
  sessionChoice = choice;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Not persisted; this page session still honours the choice.
  }
  if (choice === "granted") {
    // If the tag has not booted yet, its consent default reads the stored choice.
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (typeof gtag === "function") gtag("consent", "update", { analytics_storage: "granted" });
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function ConsentBanner() {
  const choice = useSyncExternalStore(subscribe, readChoice, () => SERVER_SNAPSHOT);
  if (choice !== NO_CHOICE) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      // Bottom-left; on phones it sits above the bottom-right chat launcher.
      className="animate-scale-in fixed inset-x-3 bottom-24 z-50 rounded-2xl border border-line bg-white p-4 shadow-xl shadow-brand-900/10 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-sm"
    >
      <p className="text-sm leading-6 text-slate-700">
        We use Google Analytics cookies to understand how visitors use jsyxi.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link
          href="/legal/privacy"
          className="mr-auto inline-flex min-h-11 items-center rounded-md px-1 text-sm font-medium text-brand-700 underline underline-offset-4 hover:text-brand-800 sm:min-h-9"
        >
          Privacy
        </Link>
        <Button type="button" variant="secondary" className="h-11 sm:h-9" onClick={() => saveChoice("denied")}>
          Reject
        </Button>
        <Button type="button" className="h-11 sm:h-9" onClick={() => saveChoice("granted")}>
          Accept
        </Button>
      </div>
    </div>
  );
}
