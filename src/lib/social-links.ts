// Official jsyxi profiles and the owner's profile, supplied by the owner (2026-12-25).
// Plain data, client-safe. Used by the footer, the About page and the Organization JSON-LD (sameAs).

export const SOCIAL_LINKS = {
  youtube: { label: "YouTube", handle: "@jsyxi", href: "https://www.youtube.com/@jsyxi" },
  instagram: { label: "Instagram", handle: "@jsyxi_official", href: "https://www.instagram.com/jsyxi_official/" },
} as const;

/** YouTube channel id for the public RSS feed of recent videos. */
export const YOUTUBE_CHANNEL_ID = "UC7qcNVP8ZOzr8JN2t9fG6uA";

export const OWNER = {
  name: "Maheshbhai Rojasara",
  role: "Owner",
  linkedin: "https://www.linkedin.com/in/maheshbhai-rojasara-128317457",
} as const;

/** Public support inbox the owner gave for enquiries. */
export const SUPPORT_EMAIL = "support@jsyxi.com";

/** Real products and stores built and run by the jsyxi team (screenshots in /public/portfolio). */
export const PORTFOLIO = [
  {
    slug: "crazy-deals",
    title: "Crazy Deals",
    kind: "Shopify app",
    summary:
      "A Shopify app for volume discounts, fixed-price and mix & match bundles, buy X get Y deals, free gifts and free-shipping goals that run as native Shopify discounts.",
    tags: ["Shopify app", "Discount functions", "Theme app extension"],
    image: "/portfolio/crazy-deals-shopify-app.webp",
    href: "https://apps.shopify.com/crazy-deals",
    internal: "/shopify",
  },
  {
    slug: "glowquill",
    title: "Glowquill",
    kind: "AI SaaS for Shopify",
    summary:
      "An AI article writer for Shopify stores: SEO blog articles and Instagram posts made from the store's own catalogue and product photos, published instantly or on a schedule.",
    tags: ["AI content", "Shopify SEO", "Scheduling"],
    image: "/portfolio/glowquill-ai-writer.webp",
    href: "https://app.jsyxi.com/",
    internal: null,
  },
  {
    slug: "glowfinch",
    title: "Glowfinch",
    kind: "Ecommerce store",
    summary:
      "An artificial-jewellery store for India: a fast Next.js storefront with category browsing, wishlist, wholesale and flat-rate shipping across India.",
    tags: ["Next.js storefront", "Ecommerce", "SEO"],
    image: "/portfolio/glowfinch-store.webp",
    href: "https://glowfinch.com/",
    internal: null,
  },
  {
    slug: "jsyxi",
    title: "jsyxi widget platform",
    kind: "Multi-tenant SaaS",
    summary:
      "This site: a no-code widget builder with live preview and one-line embeds, view metering, a built-in CRM for leads and GST invoicing.",
    tags: ["Next.js", "PostgreSQL", "SaaS"],
    image: "/portfolio/jsyxi-widget-builder.webp",
    href: "/tools",
    internal: "/tools",
  },
] as const;
