import { toolGuides } from "./tool-guides";

export const articleTitles: Record<string, string> = {
  "ecommerce-conversion-rate-audit-2026": "Ecommerce Conversion Audit Checklist for 2026",
  "countdown-timers-honest-urgency": "How to Use Countdown Timers for Real Deadlines",
  "product-reviews-social-proof-placement-collection": "How to Collect and Display Product Reviews",
  "shopify-conversion-no-redesign": "Improve Shopify Conversions Without a Redesign",
  "popups-without-annoying-visitors": "Website Popups That Respect Your Visitors",
  "measure-widget-performance": "How to Measure Website Widget Performance",
  "core-web-vitals-lightweight-widgets": "Core Web Vitals and Third-Party Widgets",
  "trust-signals-indian-ecommerce": "Trust Signals for Indian Ecommerce Stores",
  "landing-page-copy-converts": "Landing Page Copy That Turns Visits Into Leads",
};

// Seeded staff personas (prisma/seed.ts seedStaff) are placeholder accounts,
// not real authors, so their names are never shown as bylines.
const SEED_PERSONAS: ReadonlySet<string> = new Set([
  "Platform Admin",
  "Maya Marketing",
  "Sam Sales",
  "Sunita Support",
  "Chris Content",
  "Farah Finance",
]);

/** A real author's name, or null so callers fall back to "jsyxi". */
export function byline(name?: string | null) {
  const trimmed = name?.trim();
  return trimmed && !SEED_PERSONAS.has(trimmed) ? trimmed : null;
}

export function articleTool(slug: string) {
  return Object.keys(toolGuides).find(key => toolGuides[key].guide === slug);
}

const groups = [
  /shopify|theme|ecommerce-platform/,
  /shipping|discount|offer|coupon|free-gift|bundle|buy-2|quantity|christmas|festive|countdown|urgency|popup/,
  /cart|checkout|return-policy|rto|cod-|purchase|retention|shipping/,
  /social-proof|review|testimonial|trust|rating|client-logo|team-page/,
  /whatsapp|chat|support|contact|business-hours|response-time/,
  /crm|lead|contact-form|form-|b2b|sales/,
  /local|business-profile|store-locator|map-|restaurant|business-hours/,
  /analytics|tracking|measure|ab-testing|conversion-rate|performance|traffic/,
  /marketing|campaign|email|instagram|google-ads|social-share/,
  /seo|keyword|schema|linking|search|redesign|content-strategy|refreshing|traffic/,
  /accessib|cookie|privacy|age-verification|trust|first-party/,
  /landing|copy|product-page|pricing|descriptions|homepage|cta|microcopy|bounce-rate|conversion/,
  /image|photo|lightbox|gallery|instagram|slider|portfolio|logo/,
  /speed|maintenance|core-web|bloat|redesign|launch-checklist|image-optimization/,
  /software|development|agency|choosing|crm|workflow/,
  /how-to-add|how-to-build|how-to-use|widget|no-code|embed/,
];

function keywords(slug: string) {
  return new Set(slug.split("-").filter(word => word.length >= 4 && !["your", "with", "that", "website", "guide", "without", "checklist"].includes(word)));
}

export function relatedArticles<T extends { slug: string }>(slug: string, candidates: readonly T[]) {
  const words = keywords(slug);
  const topics = groups.filter(pattern => pattern.test(slug));
  // The database supplies newest first, which breaks ties within a topic.
  return candidates.filter(item => item.slug !== slug).map(item => ({
    item,
    score: topics.filter(re => re.test(item.slug)).length * 2 +
      [...keywords(item.slug)].filter(word => words.has(word)).length * 3,
  })).sort((a,b) => b.score - a.score).slice(0, 3).map(match => match.item);
}
