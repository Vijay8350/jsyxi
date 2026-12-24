// Topics offered by the public contact form. `value` is sent as the lead's
// serviceTopic (enquiries) and is what the lead-queue routing map matches on.
// Service slugs double as topic values so /contact?service=<slug> pre-selects them.
// Client-safe plain data.

export const CONTACT_TOPICS = [
  { value: "shopify-development", label: "Shopify development" },
  { value: "ecommerce-development", label: "Ecommerce website development" },
  { value: "software-development", label: "Custom software" },
  { value: "custom-crm-development", label: "Custom CRM" },
  { value: "system-application-development", label: "ERP / inventory software" },
  { value: "server-network-solutions", label: "Cloud & server setup" },
  { value: "mobile-app-development", label: "Mobile app" },
  { value: "digital-marketing-seo", label: "SEO & digital marketing" },
  { value: "widget-setup", label: "Widget setup & installation" },
  { value: "support", label: "Help with my jsyxi account" },
  { value: "quote", label: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export const DEFAULT_CONTACT_TOPIC: ContactTopic = "quote";

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && CONTACT_TOPICS.some((t) => t.value === value);
}

export function contactTopicLabel(value: string): string | undefined {
  return CONTACT_TOPICS.find((t) => t.value === value)?.label;
}
