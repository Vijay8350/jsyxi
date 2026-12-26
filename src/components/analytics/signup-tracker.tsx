"use client";

import { useEffect } from "react";
import { SIGNUP_COOKIE, trackEvent } from "@/lib/analytics";

/**
 * Sign-up ends in a server-side redirect, so the action leaves a short-lived cookie and the first
 * customer-panel page records sign_up here, then clears the cookie so it fires only once.
 */
export function SignupTracker() {
  useEffect(() => {
    if (!document.cookie.split("; ").some((c) => c === `${SIGNUP_COOKIE}=1`)) return;
    document.cookie = `${SIGNUP_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
    trackEvent("sign_up", { method: "email" });
  }, []);
  return null;
}
