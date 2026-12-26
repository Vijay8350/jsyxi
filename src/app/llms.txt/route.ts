import { prisma } from "@/lib/db";
import { businessInfo } from "@/lib/business-info";
import { helpGuides } from "@/lib/help-guides";
import { formatMoney } from "@/lib/money";
import { isUnlimitedWidgets, PAID_PAUSE_MULTIPLIER } from "@/lib/plan-limits";
import { SITE_URL, isIndexableCaseStudy } from "@/lib/seo";
import { OWNER, PORTFOLIO, SOCIAL_LINKS } from "@/lib/social-links";

// /llms.txt (llmstxt.org): a plain-Markdown map of the public site for AI assistants and AI search
// (ChatGPT, Claude, Perplexity, Gemini). Built from the database like the sitemap, so new tools,
// services and articles appear as soon as they are published.
export const dynamic = "force-dynamic";

const oneLine = (s: string | null | undefined, max = 220) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
};
const link = (title: string, path: string, note?: string | null) =>
  `- [${title.replace(/[[\]]/g, "")}](${SITE_URL}${path})${note ? `: ${oneLine(note)}` : ""}`;

export async function GET() {
  const business = businessInfo();
  const [tools, services, plans, content] = await Promise.all([
    prisma.tool.findMany({
      where: { status: "published" },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
      select: { key: true, name: true, description: true, category: { select: { name: true } } },
    }),
    prisma.service.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, title: true, summary: true },
    }),
    prisma.plan.findMany({
      where: { status: "active" },
      orderBy: { sortOrder: "asc" },
      select: { name: true, isFree: true, priceAmount: true, priceCurrency: true, billingInterval: true, maxWidgets: true, maxMonthlyViews: true, brandingRemovable: true, hardViewCutoff: true },
    }),
    prisma.contentItem.findMany({
      where: { status: "published", type: { in: ["blog", "case_study", "help_article"] } },
      orderBy: { publishedAt: "desc" },
      select: { type: true, slug: true, title: true, excerpt: true, body: true },
    }),
  ]);

  const byCategory = new Map<string, typeof tools>();
  for (const t of tools) byCategory.set(t.category.name, [...(byCategory.get(t.category.name) ?? []), t]);

  const blog = content.filter((c) => c.type === "blog");
  const cases = content.filter((c) => c.type === "case_study" && isIndexableCaseStudy(c.body));
  const helpDb = content.filter((c) => c.type === "help_article");
  const help = [
    ...helpDb.map((h) => ({ slug: h.slug, title: h.title, excerpt: h.excerpt })),
    ...helpGuides.filter((g) => !helpDb.some((h) => h.slug === g.slug)),
  ];

  const planLine = (p: (typeof plans)[number]) => {
    const price = p.isFree || !p.priceAmount ? "free" : `${formatMoney(p.priceAmount, p.priceCurrency)} per ${p.billingInterval === "annual" ? "year" : "month"} (GST inclusive)`;
    const widgets = isUnlimitedWidgets(p.maxWidgets) ? "unlimited published widgets (fair use)" : `up to ${p.maxWidgets} published widget${p.maxWidgets === 1 ? "" : "s"}`;
    const views = `${p.maxMonthlyViews.toLocaleString("en-IN")} widget views a month`;
    const overLimit = p.hardViewCutoff
      ? "widgets pause once the monthly views are used, until the next month"
      : `past the views the jsyxi badge returns; widgets pause at ${PAID_PAUSE_MULTIPLIER}× the views`;
    const extras = [widgets, views, p.brandingRemovable ? "no jsyxi branding" : "small jsyxi badge", overLimit];
    return `- ${p.name}: ${price}; ${extras.join(", ")}`;
  };

  const md = [
    "# jsyxi",
    "",
    `> jsyxi is a no-code platform for embeddable website widgets (${tools.length} widgets, including reviews, forms, popups, countdown timers, WhatsApp chat and an AI chatbot) plus a growth agency for Shopify, ecommerce and software projects. You pick a widget, customize it with a live preview, publish it, and add it to any website (Shopify, WordPress, Wix, Webflow or custom HTML) with one line of embed code. Based in India; prices in INR.`,
    "",
    "Key facts:",
    "- Start free: no credit card; the free plan publishes a widget with a small jsyxi badge.",
    "- Embed: one script tag; later edits go live without changing the snippet.",
    "- Leads from jsyxi forms and widgets flow into a built-in CRM.",
    "- Paid plans are set up with the team (Upgrade or contact), not self-serve checkout.",
    `- Contact: ${SITE_URL}/contact · ${business.email}${business.phoneDisplay ? ` · phone/WhatsApp ${business.phoneDisplay}` : ""}`,
    ...(business.name ? [`- Operated by ${business.name}${business.address ? `, ${business.address}` : ""}${business.gstin ? ` (GSTIN ${business.gstin})` : ""}`] : []),
    `- Owner: ${OWNER.name} (${OWNER.linkedin})`,
    `- YouTube tutorials: ${SOCIAL_LINKS.youtube.href} · Instagram: ${SOCIAL_LINKS.instagram.href}`,
    `- Products built by the team: ${PORTFOLIO.map((p) => `${p.title} (${p.kind})`).join(", ")}`,
    "",
    "## Main pages",
    link("Home", "/", "Overview of the widget platform and the agency."),
    link("Widget catalog", "/tools", "Every widget with a live demo."),
    link("Pricing", "/pricing", "Free and paid plans."),
    link("Agency services", "/services", "Done-for-you Shopify, ecommerce and software work."),
    link("Crazy Deals for Shopify", "/shopify", "Crazy Deals by Glowfinch, our Shopify app for volume and quantity discounts, mix-and-match bundles, Buy X Get Y offers, free gifts and a free shipping bar."),
    link("Playbooks", "/case-studies", "Example project plans, not client results."),
    link("Blog", "/blog"),
    link("Help center", "/help"),
    link("About", "/about"),
    link("Contact and consultations", "/contact"),
    "",
    ...(plans.length ? ["## Plans", ...plans.map(planLine), ""] : []),
    "## Widgets",
    ...[...byCategory.entries()].flatMap(([cat, list]) => [
      `### ${cat}`,
      ...list.map((t) => link(`${t.name} widget`, `/tools/${encodeURIComponent(t.key)}`, t.description)),
      "",
    ]),
    ...(services.length
      ? [
          "## Agency services",
          `jsyxi also takes on client projects: ${services.map((s) => s.title).join(", ")}. Projects are quoted in INR after a free consultation.`,
          "",
          ...services.map((s) => link(s.title, `/services/${s.slug}`, s.summary)),
          "",
        ]
      : []),
    ...(help.length ? ["## Help center", ...help.map((h) => link(h.title, `/help/${h.slug}`, h.excerpt)), ""] : []),
    ...(cases.length ? ["## Playbooks (example project plans, not client results)", ...cases.map((c) => link(c.title, `/case-studies/${c.slug}`, c.excerpt)), ""] : []),
    ...(blog.length ? ["## Blog", ...blog.map((b) => link(b.title, `/blog/${b.slug}`, b.excerpt)), ""] : []),
    "## Optional",
    link("Terms of service", "/legal/terms"),
    link("Privacy policy", "/legal/privacy"),
    link("Refund policy", "/legal/refunds"),
    link("Sitemap (XML)", "/sitemap.xml"),
    "",
  ].join("\n");

  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
