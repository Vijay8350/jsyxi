// Client-safe marketing constants shared by the public site, the footer, the
// contact form and the site assistant. Plain data only: no env reads and no
// server imports, so client components can import it.

/** The agency call to action. The label is the same on every page. */
export const CONSULTATION_CTA = {
  href: "/contact?mode=consultation#contact-form",
  label: "Book a free consultation",
} as const;

/** The product call to action. */
export const START_FREE_CTA = { href: "/signup", label: "Start free" } as const;

/** Support and consultation hours, in one format everywhere. */
export const SUPPORT_HOURS = "Mon–Fri, 10:00–18:00 IST";

/** Platforms the one-line embed is shown working on (home page rail + assistant). */
export const EMBED_PLATFORMS = ["Shopify", "WordPress", "WooCommerce", "Webflow", "Framer", "Custom storefronts"] as const;

/**
 * How an agency project runs. Keep this consistent with what the site promises
 * elsewhere: no durations or prices (none are confirmed).
 */
export const PROJECT_STEPS = [
  {
    title: "Free consultation call",
    body: "We talk through your goals and review what you have today. There is no obligation.",
  },
  {
    title: "Written proposal and quote",
    body: "You get a written scope, timeline and quote in INR, GST included.",
  },
  {
    title: "Build in agreed milestones",
    body: "We build in the milestones set out in the proposal, with regular check-ins along the way.",
  },
  {
    title: "Launch, handover and support",
    body: "We launch, hand over and walk your team through it. Ongoing support is optional.",
  },
] as const;

/** "a" or "an" for a service or product name, e.g. "an Ecommerce Development project". */
export function indefiniteArticle(word: string): "a" | "an" {
  return /^[aeiou]/i.test(word.trim()) ? "an" : "a";
}
