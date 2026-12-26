import { businessInfo } from "./business-info";
import { OWNER, SOCIAL_LINKS } from "./social-links";

export const SITE_URL = "https://jsyxi.com";
export const SITE_NAME = "jsyxi";
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Default social share image (public/og.jpg, 1200×630). */
export const SOCIAL_IMAGE = {
  url: `${SITE_URL}/og.jpg`,
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "jsyxi website widgets",
} as const;

/* ----------------------------------------------------------- organization */

// public/jsyxi-mark.png is 512×512.
const LOGO = { url: `${SITE_URL}/jsyxi-mark.png`, width: 512, height: 512 };

const COUNTRY_CODES: Record<string, string> = { india: "IN" };

/**
 * Turns PUBLIC_BUSINESS_LOCATION (e.g. "Rajkot, Gujarat, India") into a
 * schema.org PostalAddress. Returns undefined when the location is unset so
 * no address is invented.
 */
function postalAddress(location: string, postcode = ""): Record<string, string> | undefined {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return undefined;
  const address: Record<string, string> = { "@type": "PostalAddress" };
  if (postcode) address.postalCode = postcode;
  if (parts.length === 1) {
    address.addressLocality = parts[0];
    return address;
  }
  const country = parts[parts.length - 1];
  address.addressCountry = COUNTRY_CODES[country.toLowerCase()] ?? country;
  const rest = parts.slice(0, -1);
  if (rest.length === 1) {
    address.addressLocality = rest[0];
    return address;
  }
  // Last two remaining parts are locality and region; anything before is the street.
  const region = rest[rest.length - 1];
  const regionPin = region.match(/\b\d{6}\b/)?.[0];
  address.addressRegion = regionPin ? region.replace(regionPin, "").trim() : region;
  if (regionPin && !address.postalCode) address.postalCode = regionPin;
  address.addressLocality = rest[rest.length - 2];
  if (rest.length > 2) address.streetAddress = rest.slice(0, -2).join(", ");
  return address;
}

/**
 * The single Organization entity for jsyxi. Every page that emits an
 * Organization node uses this so search engines see one consistent entity
 * under ORGANIZATION_ID.
 */
export function organizationNode(opts: { description?: string } = {}): Record<string, unknown> {
  const business = businessInfo();
  const address = business.location ? postalAddress(business.location, business.postcode) : undefined;
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    ...(business.name ? { legalName: business.name } : {}),
    url: SITE_URL,
    ...(opts.description ? { description: opts.description } : {}),
    logo: { "@type": "ImageObject", "@id": `${SITE_URL}/#logo`, ...LOGO, contentUrl: LOGO.url },
    image: { "@id": `${SITE_URL}/#logo` },
    email: business.email,
    ...(business.phone ? { telephone: business.phone } : {}),
    ...(business.gstin ? { taxID: business.gstin } : {}),
    ...(address ? { address } : {}),
    areaServed: [{ "@type": "Country", name: "India" }, "Worldwide"],
    knowsAbout: [
      "Shopify development",
      "Ecommerce development",
      "Custom software development",
      "Custom CRM development",
      "Android app development",
      "SEO",
      "Answer engine optimisation (AEO)",
      "Meta Ads",
      "Website widgets",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: `${SITE_URL}/contact`,
      email: business.email,
      ...(business.phone ? { telephone: business.phone } : {}),
      availableLanguage: ["en"],
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "10:00",
        closes: "18:00",
      },
    },
    // Official profiles (owner-supplied). Add LinkedIn company / Google Business Profile URLs when they exist.
    sameAs: [SOCIAL_LINKS.youtube.href, SOCIAL_LINKS.instagram.href],
    founder: { "@type": "Person", name: OWNER.name, jobTitle: OWNER.role, sameAs: [OWNER.linkedin] },
  };
}

export const MIN_INDEXABLE_CASE_STUDY_WORDS = 300;

export type CaseStudyCluster = "commerce" | "leads" | "software";

const CASE_STUDY_SEO_TITLES: Record<string, string> = {
  "skincare-store-trust-product-reviews": "D2C Skincare Reviews and Product Trust Playbook",
  "fashion-boutique-mobile-conversion": "Mobile Fashion Conversion Playbook",
  "home-decor-whatsapp-consultations": "Home Decor WhatsApp Consultations Playbook",
  "food-brand-product-launch-countdown": "Specialty Food Product Launch Funnel Playbook",
  "jewellery-store-social-proof": "Online Jewellery Social Proof Playbook",
  "subscription-brand-retention-journey": "Wellness Subscription Retention Playbook",
  "shopify-store-conversion-sprint": "Shopify Conversion Sprint Playbook",
  "saas-demo-request-routing": "B2B SaaS Demo Request Routing Playbook",
  "clinic-multi-location-discovery": "Multi-Location Clinic Discovery Playbook",
  "education-webinar-lead-funnel": "Education Webinar Lead Funnel Playbook",
  "real-estate-qualified-inquiries": "Real Estate Qualified Enquiries Playbook",
  "restaurant-digital-menu-hours": "Mobile Restaurant Discovery Playbook",
  "fitness-studio-class-inquiries": "Fitness Studio Class Enquiries Playbook",
  "travel-operator-whatsapp-inquiries": "Travel WhatsApp Enquiry Workflow Playbook",
  "manufacturer-quote-crm-workflow": "B2B Manufacturing Quote-to-CRM Playbook",
  "logistics-operations-dashboard": "Logistics Operations Dashboard Playbook",
  "retailer-store-locator-rollout": "Retail Store Locator Rollout Playbook",
  "professional-services-seo-funnel": "Professional Services SEO Funnel Playbook",
  "mobile-commerce-loyalty-app": "Mobile Commerce Loyalty App Playbook",
  "agency-multi-client-widget-ops": "Agency Widget Operations Playbook",
};

const COMMERCE_SLUGS = /^(skincare|fashion|home-decor|food-brand|jewellery|subscription|shopify|mobile-commerce)/;
const LEAD_SLUGS = /^(saas|clinic|education|real-estate|restaurant|fitness|travel|professional-services)/;

function truncateAtWord(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const draft = value.slice(0, Math.max(0, maxLength - 3));
  const lastSpace = draft.lastIndexOf(" ");
  return `${(lastSpace > 30 ? draft.slice(0, lastSpace) : draft).trimEnd()}...`;
}

export function absoluteSiteUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  try {
    const url = new URL(path, SITE_URL);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function caseStudyPageUrl(slug: string): string {
  return `${SITE_URL}/case-studies/${encodeURIComponent(slug)}`;
}

export function contentWordCount(body: string): number {
  return body.trim() ? body.trim().split(/\s+/).length : 0;
}

export function isIndexableCaseStudy(body: string): boolean {
  return contentWordCount(body) >= MIN_INDEXABLE_CASE_STUDY_WORDS;
}

export function caseStudySeoTitle(slug: string, fallbackTitle: string): string {
  return CASE_STUDY_SEO_TITLES[slug] ?? fallbackTitle;
}

export function caseStudySeoDescription(excerpt: string | null | undefined): string | undefined {
  if (!excerpt) return undefined;
  const normalized = excerpt.replace(/\s+/g, " ").trim();
  const prefix = "Illustrative case study:";

  if (!normalized.toLowerCase().startsWith(prefix.toLowerCase())) {
    return truncateAtWord(normalized, 155);
  }

  const unlabelled = normalized.slice(prefix.length).trim();
  const core = unlabelled
    ? `${unlabelled.charAt(0).toUpperCase()}${unlabelled.slice(1)}`
    : "A practical project plan";
  const suffix = " Example plan, not client results.";
  return `${truncateAtWord(core, 155 - suffix.length)}${suffix}`;
}

export function caseStudyCluster(slug: string): CaseStudyCluster {
  if (COMMERCE_SLUGS.test(slug)) return "commerce";
  if (LEAD_SLUGS.test(slug)) return "leads";
  return "software";
}

export function caseStudyClusterLabel(slug: string): string {
  switch (caseStudyCluster(slug)) {
    case "commerce":
      return "Ecommerce and conversion";
    case "leads":
      return "Lead generation and discovery";
    case "software":
      return "Software and operations";
  }
}

/* ------------------------------------------------------------------- blog */

export const BLOG_SECTION_URL = `${SITE_URL}/blog`;
const WORDS_PER_MINUTE = 220;

export function blogPageUrl(slug: string): string {
  return `${SITE_URL}/blog/${encodeURIComponent(slug)}`;
}

export function readingTimeMinutes(body: string): number {
  return Math.max(1, Math.round(contentWordCount(body) / WORDS_PER_MINUTE));
}

export function blogSeoDescription(
  excerpt: string | null | undefined,
  body: string,
): string {
  const source = (excerpt ?? body).replace(/[#*>`_]/g, " ").replace(/\s+/g, " ").trim();
  return truncateAtWord(source, 155);
}

export type FaqEntry = { question: string; answer: string };

const FAQ_HEADING = /^##\s+frequently asked questions\s*$/i;

/**
 * Pulls the visible "Frequently asked questions" Q&A pairs out of a Markdown
 * body so they can be emitted as FAQPage structured data. Only content that is
 * actually rendered on the page is returned — marking up anything else would
 * violate Google's structured-data guidelines.
 */
export function extractFaqEntries(body: string): FaqEntry[] {
  const blocks = body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const start = blocks.findIndex((block) => FAQ_HEADING.test(block.split("\n")[0]));
  if (start === -1) return [];

  const entries: FaqEntry[] = [];
  let question: string | null = null;
  let answer: string[] = [];

  const flush = () => {
    if (question && answer.length > 0) {
      entries.push({ question, answer: answer.join(" ") });
    }
    question = null;
    answer = [];
  };

  for (const block of blocks.slice(start + 1)) {
    if (block.startsWith("## ")) break; // next top-level section ends the FAQ
    if (block.startsWith("### ")) {
      flush();
      question = plainText(block.slice(4));
      continue;
    }
    if (question) answer.push(plainText(block));
  }
  flush();

  return entries.filter((entry) => entry.question.length > 0 && entry.answer.length > 0);
}

// Strip the inline Markdown a rendered answer would not show as syntax.
function plainText(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}
