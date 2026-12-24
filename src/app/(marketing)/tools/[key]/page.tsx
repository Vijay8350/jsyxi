import { PageSchema } from "@/components/seo/page-schema";
import { JsonLd } from "@/components/seo/json-ld";
import { toolGuides } from "@/lib/tool-guides";
import { sampleReviewBodies } from "@/lib/public-reviews";
import { pageMetadata, pageSummary } from "@/lib/page-metadata";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import { createElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { toolIcon } from "@/lib/tools/icons";
import type { ToolConfigSchema } from "@/lib/tools/types";
import { ToolDemo } from "@/components/marketing/tool-demo";
import { DualCta, TechBackdrop } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";

type Params = { params: Promise<{ key: string }> };

async function getTool(key: string) {
  return prisma.tool.findFirst({
    where: { key, status: "published" },
    include: {
      category: true,
      templates: { where: { status: "published" }, orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function generateStaticParams() {
  const tools = await prisma.tool.findMany({ where: { status: "published" }, select: { key: true } });
  return tools.map((t) => ({ key: t.key }));
}

// The root layout appends " · jsyxi" (8 characters); keep rendered titles ≤ 62.
const MAX_TITLE = 54;

function toolTitle(name: string): string {
  for (const title of [`Free ${name} Widget for Websites`, `Free ${name} Widget`]) {
    if (title.length <= MAX_TITLE) return title;
  }
  return `${name} Widget`;
}

function toolPath(key: string): string {
  return "/tools/" + encodeURIComponent(key);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { key } = await params;
  const tool = await getTool(key);
  if (!tool) return { title: "Tool not found" };
  // Hand-written per-tool summaries live in page-metadata; otherwise the
  // tool's own one-line description is used as is.
  return pageMetadata(toolPath(tool.key), toolTitle(tool.name), tool.description);
}

function badgeTone(b: string): "amber" | "green" | "brand" | "slate" {
  if (b === "Popular") return "amber";
  if (b === "New") return "green";
  if (b === "Conversion") return "brand";
  return "slate";
}


export default async function ToolLandingPage({ params }: Params) {
  const { key } = await params;
  const tool = await getTool(key);
  if (!tool) notFound();

  const schema = tool.configSchema as unknown as ToolConfigSchema;

  const where = { approved: true, toolKey: key, body: { notIn: sampleReviewBodies } };
  const guide = toolGuides[key];
  const relatedSelect = { key: true, name: true, description: true } as const;
  const [article, reviews, stats, sameCategory, sharedBadge] = await Promise.all([
    guide ? prisma.contentItem.findFirst({
      where: { type: "blog", status: "published", slug: guide.guide },
      select: { title: true, slug: true },
    }) : null,
    prisma.siteTestimonial.findMany({
      where, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 6,
    }),
    prisma.siteTestimonial.aggregate({ where, _avg: { rating: true }, _count: true }),
    prisma.tool.findMany({
      where: { status: "published", categoryId: tool.categoryId, key: { not: tool.key } },
      orderBy: { sortOrder: "asc" },
      take: 6,
      select: relatedSelect,
    }),
    // Small categories are topped up with widgets that share a badge (e.g. Conversion).
    tool.badges.length > 0
      ? prisma.tool.findMany({
          where: { status: "published", categoryId: { not: tool.categoryId }, badges: { hasSome: tool.badges } },
          orderBy: { sortOrder: "asc" },
          take: 4,
          select: relatedSelect,
        })
      : [],
  ]);
  const avgRating = stats._avg.rating ?? 0;
  const related = sameCategory.length >= 4
    ? sameCategory
    : [...sameCategory, ...sharedBadge].slice(0, 4);

  const path = toolPath(tool.key);
  const url = SITE_URL + path;
  const title = toolTitle(tool.name);
  const description = pageSummary(path) ?? tool.description;
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": url + "#software",
    name: tool.name + " widget",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url,
    description,
    mainEntityOfPage: { "@id": url + "#webpage" },
    publisher: { "@id": ORGANIZATION_ID },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };

  return (
    <>
      <PageSchema path={path} name={tool.name} parent="Tools" title={title} description={description} />
      <JsonLd id="tool-software-schema" data={softwareSchema} />
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-line/70 bg-hero-grid">
        <TechBackdrop className="-z-10" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <Link
            href="/tools"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" /> All tools
          </Link>
          <Reveal className="mt-5 max-w-3xl">
            <div className="flex flex-col items-start gap-5 sm:flex-row">
              <span className="animate-float flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-700/20">
                {createElement(toolIcon(tool.key), { className: "h-8 w-8" })}
              </span>
              <div>
                <h1 className="text-[clamp(2.1rem,7vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-ink">
                  {tool.name} widget for your website
                </h1>
                {tool.badges.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {tool.badges.map((b) => (
                      <Badge key={b} tone={badgeTone(b)}>
                        {b}
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{tool.description}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={100} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={"/signup?tool=" + encodeURIComponent(tool.key)} size="lg" className="w-full rounded-full sm:w-auto">
              Sign up to publish &amp; embed
            </ButtonLink>
            <ButtonLink href="/pricing" variant="secondary" size="lg" className="w-full rounded-full sm:w-auto">
              See pricing
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Live demo */}
      <section id="demo" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14">
        <Reveal className="mb-6 text-center">
          <Badge tone="brand" className="mx-auto">
            Live demo · no signup needed
          </Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink">Try it now — tweak it live</h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-600">
            Edit the settings and check the live preview. Your changes are saved in this browser.
          </p>
        </Reveal>
        <Reveal delay={100}>
          <ToolDemo key={tool.key} toolKey={tool.key} schema={schema}
            templates={tool.templates.map(t => ({ name: t.name, preset: t.presetConfig as Record<string, unknown> }))} />
        </Reveal>
      </section>

      {/* Ratings & reviews */}
      {reviews.length > 0 && (
        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
            <Reveal className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
              <div>
                <Badge tone="amber" className="mx-auto sm:mx-0">Ratings &amp; reviews</Badge>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink">{tool.name} reviews</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-5xl font-extrabold leading-none text-ink">{avgRating.toFixed(1)}</span>
                <div>
                  <div className="flex gap-0.5" aria-label={`${avgRating.toFixed(1)} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={i < Math.round(avgRating) ? "h-5 w-5 fill-current text-amber-400" : "h-5 w-5 fill-none text-slate-200"}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {stats._count} review{stats._count === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.map((review, index) => (
                <Reveal key={review.id} delay={(index % 3) * 70}>
                  <figure className="premium-card flex h-full flex-col rounded-2xl p-6">
                    <div className="flex gap-0.5 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, star) => (
                        <Star key={star} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-slate-700">
                      &ldquo;{review.body}&rdquo;
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                        {review.authorName.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                      </span>
                      <span className="text-sm">
                        <span className="block font-semibold text-ink">{review.authorName}</span>
                        {review.authorRole && <span className="block text-xs text-slate-500">{review.authorRole}</span>}
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {guide && (
        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <p className="section-kicker">Setup guide</p>
            <h2 className="mt-3 text-3xl font-bold text-ink">How to use {tool.name} on your site</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {[
                ["Choose a use case", guide.example],
                ["Install the widget", "Try the settings above, then save and publish the widget in your workspace. Copy the embed code into your site and check the live page in a fresh browser."],
                ["Check before launch", guide.check],
              ].map(([title, copy]) => (
                <div key={title} className="border-t border-line pt-5">
                  <h3 className="text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-2 leading-7 text-slate-600">{copy}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-5 font-medium text-brand-800 underline underline-offset-4">
              {article && <Link href={"/blog/" + article.slug}>{article.title}</Link>}
              <Link href="/help/installing-embed-snippet">Where to paste the embed code</Link>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="related-widgets" className="mx-auto max-w-6xl px-4 py-16">
        <p className="section-kicker">Keep exploring</p>
        <h2 id="related-widgets" className="mt-3 text-3xl font-bold text-ink">Related widgets</h2>
        {related.length > 0 && (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.key}>
                <Link
                  href={toolPath(item.key)}
                  prefetch={false}
                  className="premium-card group flex h-full items-start gap-4 rounded-2xl p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    {createElement(toolIcon(item.key), { className: "h-5 w-5", "aria-hidden": true })}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink group-hover:text-brand-700">{item.name}</span>
                    <span className="mt-1 block text-sm leading-6 text-slate-600">{item.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-8 text-slate-600">
          Want us to set it up for you?{" "}
          <Link
            href="/contact?mode=consultation#contact-form"
            className="font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
          >
            Book a free consultation
          </Link>
        </p>
      </section>

      <DualCta
        title={`Ready to launch ${tool.name}?`}
        description="Sign up free to publish and embed it — or let our agency set it up for you."
        primary={{ href: "/signup?tool=" + encodeURIComponent(tool.key), label: "Start free" }}
      />
    </>
  );
}
