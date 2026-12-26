/**
 * Client-side analytics events. The site loads Google Tag Manager (GoogleTag), so events go to
 * the dataLayer as `{ event, ...params }`; a GA4 Event tag in the GTM container forwards them.
 * Safe to call before GTM has loaded (it replays the queued dataLayer) and when no tag is set.
 *
 * Events: sign_up, generate_lead (lead_type), widget_published (tool_key), click_whatsapp,
 * click_phone (link_area). Never put personal data (names, emails, phone numbers) in params.
 */
import { CONSENT_STORAGE_KEY } from "@/components/analytics/consent";

export type AnalyticsEvent = "sign_up" | "generate_lead" | "widget_published" | "click_whatsapp" | "click_phone";

/**
 * Every param any event sends. GTM's data model keeps a key from an earlier push until it is
 * overwritten, so each push sets the keys it does not use to undefined; otherwise e.g. a sign_up
 * after a footer phone click would carry link_area "footer" into GA4. Add new params here too.
 */
export const EVENT_PARAMS = [
  "link_area", "page_path", "method", "lead_type", "lead_topic", "plan", "billing", "tool_key", "republish",
] as const;

type TagWindow = { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void; __jsyxiConsent?: number };

/**
 * Consent Mode v2 requires the consent default to reach the dataLayer before any event. The Google
 * tag bootstrap (google-tag.tsx) is lazyOnload, so an event fired earlier (e.g. a tap on the
 * WhatsApp button while the page loads) queues the same default first; the bootstrap then skips it.
 */
function ensureConsentDefault(w: TagWindow): void {
  if (w.__jsyxiConsent) return;
  w.__jsyxiConsent = 1;
  // gtag must push the real `arguments` object: GTM only treats Arguments objects as gtag commands.
  // eslint-disable-next-line prefer-rest-params
  w.gtag = w.gtag || function gtag() { w.dataLayer.push(arguments); };
  let granted = false;
  try { granted = window.localStorage.getItem(CONSENT_STORAGE_KEY) === "granted"; } catch {}
  w.gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: granted ? "granted" : "denied", wait_for_update: 500,
  });
}

export type EventParams = Partial<Record<(typeof EVENT_PARAMS)[number], string | number | undefined>>;

export function trackEvent(event: AnalyticsEvent, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as TagWindow;
  w.dataLayer = w.dataLayer || [];
  ensureConsentDefault(w);
  const reset: Record<string, undefined> = {};
  for (const key of EVENT_PARAMS) reset[key] = undefined;
  w.dataLayer.push({ ...reset, ...params, event });
}

/** Cookie set by signupAction for one redirect, so the next panel page can record sign_up once. */
export const SIGNUP_COOKIE = "jsyxi_signup";
