// Search-focused names for the agency service pages. The DB `Service` row keeps
// its own title (shown as the small kicker); these drive the page H1, the footer
// anchors and the "Example project plans" links. Plain data, client-safe.

export type ServiceKeyword = {
  /** Keyword H1 on /services/<slug>. */
  h1: string;
  /** Footer and cross-link anchor text. */
  anchor: string;
  /** Case-study slugs shown as "Example project plans" (rendered only if published). */
  playbooks: string[];
  /** Short capability pills shown on service cards. */
  tags: string[];
};

export const SERVICE_KEYWORDS: Record<string, ServiceKeyword> = {
  "shopify-development": {
    h1: "Shopify development company in India",
    anchor: "Shopify development",
    playbooks: ["shopify-store-conversion-sprint", "fashion-boutique-mobile-conversion"],
    tags: ["Custom themes","Shopify apps","Store setup & migration"],
  },
  "ecommerce-development": {
    h1: "Ecommerce website development",
    anchor: "Ecommerce development",
    playbooks: ["fashion-boutique-mobile-conversion"],
    tags: ["WooCommerce","Checkout & payments","Integrations"],
  },
  "software-development": {
    h1: "Custom software development",
    anchor: "Custom software development",
    playbooks: ["logistics-operations-dashboard"],
    tags: ["Web apps","Dashboards","APIs & integrations"],
  },
  "custom-crm-development": {
    h1: "Custom CRM development",
    anchor: "Custom CRM development",
    playbooks: ["manufacturer-quote-crm-workflow", "saas-demo-request-routing"],
    tags: ["Lead pipelines","Automations","Reporting"],
  },
  "system-application-development": {
    h1: "ERP & inventory software development",
    anchor: "ERP & inventory software",
    playbooks: ["logistics-operations-dashboard"],
    tags: ["Inventory","Billing & GST","Operations"],
  },
  "server-network-solutions": {
    h1: "Cloud server setup & DevOps",
    anchor: "Cloud & server setup",
    playbooks: ["logistics-operations-dashboard"],
    tags: ["Cloud setup","Deployments","Backups & monitoring"],
  },
  "mobile-app-development": {
    h1: "Mobile app development",
    anchor: "Mobile app development",
    playbooks: ["mobile-commerce-loyalty-app"],
    tags: ["iOS & Android","Cross-platform apps","App store launch"],
  },
  "digital-marketing-seo": {
    h1: "SEO & digital marketing",
    anchor: "SEO & digital marketing",
    playbooks: ["professional-services-seo-funnel"],
    tags: ["Technical SEO","Local SEO","Content & analytics"],
  },
};

/** The eight agency services in display order (footer + home cross-links). */
export const SERVICE_LINKS = Object.entries(SERVICE_KEYWORDS).map(([slug, k]) => ({
  href: `/services/${slug}`,
  label: k.anchor,
}));
