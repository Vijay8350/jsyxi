import { PageSchema } from "@/components/seo/page-schema";
import { sampleReviewBodies } from "@/lib/public-reviews";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, IndianRupee, Mail, MapPin, ShoppingBag, Sparkles, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { businessInfo } from "@/lib/business-info";
import { SUPPORT_EMAIL } from "@/lib/social-links";
import { CONSULTATION_CTA, EMBED_PLATFORMS, START_FREE_CTA, SUPPORT_HOURS } from "@/lib/site-facts";
import { toolIcon } from "@/lib/tools/icons";
import { latestYouTubeVideos } from "@/lib/youtube";
import { ServiceStack } from "@/components/marketing/service-stack";
import { HeroVisual } from "@/components/marketing/home/hero-visual";
import { HomeFaq } from "@/components/marketing/home/home-faq";
import { MarqueeBand } from "@/components/marketing/home/marquee-band";
import { PillLink } from "@/components/marketing/home/pill-link";
import { PortfolioStack } from "@/components/marketing/home/portfolio-stack";
import { ProcessSection } from "@/components/marketing/home/process-section";
import { TechStrip } from "@/components/marketing/home/tech-strip";
import { YouTubeSection } from "@/components/marketing/home/youtube-section";

const HOME_TITLE = "No-Code Website Widgets & Shopify Agency in India | jsyxi";

// ISR: picks up service, tool and video changes without a rebuild. (Admin
// service edits revalidate /services only; this keeps the home stack current.)
export const revalidate = 300;

function publishedToolCount() {
  return prisma.tool.count({ where: { status: "published" } });
}

export async function generateMetadata(): Promise<Metadata> {
  const count = await publishedToolCount();
  const description =
    `Try ${count > 0 ? count + " " : ""}no-code website widgets free: reviews, WhatsApp chat, forms and popups. ` +
    "Or hire our team for Shopify, ecommerce and custom software builds.";
  const base = pageMetadata("/", HOME_TITLE, description);
  return {
    ...base,
    title: { absolute: HOME_TITLE },
    openGraph: { ...base.openGraph, title: HOME_TITLE },
    twitter: { ...base.twitter, title: HOME_TITLE },
  };
}

const HERO_LABELS = ["Shopify", "Ecommerce", "Custom software", "Website widgets"];

/** Text links on night surfaces: mint focus ring (the global ring is unlayered, hence `!`). */
const NIGHT_LINK =
  "font-semibold text-white underline decoration-brand-300 decoration-2 underline-offset-[6px] hover:decoration-white focus-visible:outline-brand-300!";

export default async function HomePage() {
  const [tools, toolCount, services, testimonials, videos] = await Promise.all([
    prisma.tool.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
      take: 8,
      select: { id: true, key: true, name: true, description: true },
    }),
    publishedToolCount(),
    prisma.service.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, title: true, summary: true, icon: true },
    }),
    prisma.siteTestimonial.findMany({
      where: { approved: true, featured: true, body: { notIn: sampleReviewBodies } },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    latestYouTubeVideos(3),
  ]);

  const { location } = businessInfo();
  const widgetsLabel = toolCount > 0 ? `${toolCount} no-code` : "No-code";
  const [supportDays, supportTimes] = SUPPORT_HOURS.split(", ");
  const facts = [
    ...(services.length > 0 ? [{ value: String(services.length), label: "development services" }] : []),
    ...(toolCount > 0 ? [{ value: String(toolCount), label: "no-code widgets" }] : []),
    { value: "INR", label: "written quotes, GST included" },
    supportTimes
      ? { value: supportDays, label: `${supportTimes}, consultations and support` }
      : { value: SUPPORT_HOURS, label: "consultations and support" },
  ];

  return (
    <>
      <PageSchema path="/" name="No-code website widgets and Shopify, ecommerce and software development" />

      {/* 1 · Hero */}
      <section className="surface-night relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_70%_35%,#000_15%,transparent_70%)]" />
          <div className="absolute -right-48 -top-48 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.2),transparent)]" />
          <div className="absolute -bottom-72 -left-48 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.12),transparent)]" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10 lg:pb-28 lg:pt-20">
          <div>
            <ul
              aria-label="What we do"
              className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-white/70 sm:text-xs sm:tracking-[0.24em]"
            >
              {HERO_LABELS.map((label, index) => (
                <li key={label} className="flex items-center gap-3">
                  {index > 0 && (
                    <span aria-hidden className="text-brand-300">
                      /
                    </span>
                  )}
                  {label}
                </li>
              ))}
            </ul>

            <h1 className="mt-7 text-[clamp(2.35rem,10.5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] lg:text-[clamp(3.6rem,5.4vw,4.75rem)]">
              We build Shopify stores, custom software &amp; <span className="serif-accent">growth widgets</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">
              We&apos;re a development agency in {location || "India"} that builds Shopify stores, ecommerce sites and
              custom business software. We also make {widgetsLabel.toLowerCase()} website widgets you can add to your
              site, free to start.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <PillLink href={CONSULTATION_CTA.href} tone="mint">
                {CONSULTATION_CTA.label}
              </PillLink>
              <PillLink href="/tools" tone="outline-light">
                Try widgets free
              </PillLink>
            </div>

            <p className="mt-6 text-sm text-white/70">
              Prefer to explore first?{" "}
              <Link href="/tools" className={`inline-flex items-center gap-1 ${NIGHT_LINK}`}>
                Browse all {toolCount > 0 ? `${toolCount} ` : ""}widgets <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            </p>

            <ul aria-label="Good to know" className="mt-10 flex flex-wrap gap-2">
              <li className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80">
                <IndianRupee aria-hidden className="h-3.5 w-3.5 text-brand-300" /> Written quotes in INR · GST included
              </li>
              {location && (
                <li className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80">
                  <MapPin aria-hidden className="h-3.5 w-3.5 text-brand-300" /> {location}
                </li>
              )}
              <li>
                <Link
                  href="/shopify"
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80 transition-colors hover:border-brand-300/60 hover:text-white focus-visible:rounded-full! focus-visible:outline-brand-300!"
                >
                  <ShoppingBag aria-hidden className="h-3.5 w-3.5 text-brand-300" /> Crazy Deals app on the Shopify App
                  Store
                  <ArrowUpRight aria-hidden className="h-3 w-3" />
                </Link>
              </li>
              <li className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80">
                <Sparkles aria-hidden className="h-3.5 w-3.5 text-brand-300" /> Free plan · no card
              </li>
            </ul>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* 2 · Keyword marquee */}
      <MarqueeBand />

      {/* 3 · Statement */}
      <section aria-labelledby="what-we-do" className="surface-cream">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <h2 id="what-we-do" className="eyebrow">
            What we do
          </h2>
          <p className="mt-8 max-w-6xl text-[clamp(1.85rem,4.3vw,3.85rem)] font-extrabold leading-[1.08] tracking-[-0.04em]">
            We design, build and grow Shopify stores, ecommerce sites and business software — and give you free widgets
            to <span className="text-[#736f66]">turn visitors into enquiries,</span>{" "}
            <span className="serif-accent">from launch to long-term growth.</span>
          </p>
          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ink/15 pt-10 lg:mt-20 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-ink/15">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse justify-end gap-2 sm:pr-6 lg:px-8 lg:first:pl-0">
                <dt className="text-sm leading-snug text-slate-600 sm:text-base">{fact.label}</dt>
                <dd className="text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-5xl">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4 · Services (sticky stack: no overflow-hidden or cv-auto here) */}
      <section aria-labelledby="services-heading" className="surface-night relative isolate">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-60 top-40 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.1),transparent)]" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
            <div>
              <p className="eyebrow">Our services</p>
              <h2 id="services-heading" className="display-lg mt-6">
                Development services for <span className="serif-accent">growing</span> businesses
              </h2>
            </div>
            <div>
              <p className="max-w-lg text-lg leading-relaxed text-white/70">
                From Shopify stores and ecommerce sites to CRMs, ERP and mobile apps, we plan, build and support the
                software your business runs on. Every project starts with a free consultation and a written quote in
                INR, GST included.
              </p>
              <Link href="/services" className={`mt-6 inline-flex min-h-11 items-center gap-2 text-base ${NIGHT_LINK}`}>
                View all services <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <ServiceStack services={services} className="mt-14 lg:mt-20" />
        </div>
      </section>

      {/* 5 · Tech strip */}
      <TechStrip />

      {/* 6 · Portfolio (sticky stack: no overflow-hidden or cv-auto here) */}
      <section aria-labelledby="portfolio-heading" className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
            <div>
              <p className="eyebrow">Our work</p>
              <h2 id="portfolio-heading" className="display-lg mt-6 text-ink">
                Products &amp; stores <span className="serif-accent text-brand-700">we&apos;ve built</span>
              </h2>
            </div>
            <p className="max-w-lg text-lg leading-relaxed text-slate-600">
              Real products we design, build and run ourselves: a Shopify app, an AI writer for Shopify stores, an
              ecommerce store and the widget platform you&apos;re on now.
            </p>
          </div>
          <PortfolioStack className="mt-14 lg:mt-20" />
        </div>
      </section>

      {/* 7 · Widgets */}
      <section aria-labelledby="widgets-heading" className="cv-auto surface-cream">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
            <div>
              <p className="eyebrow">Website widgets</p>
              <h2 id="widgets-heading" className="display-lg mt-6">
                {widgetsLabel} <span className="serif-accent">widgets</span>, free to start
              </h2>
            </div>
            <p className="max-w-lg text-lg leading-relaxed text-slate-600">
              Reviews, WhatsApp chat, enquiry forms, popups and more. Pick a template, customise it with a live preview
              and publish it with one line of code.
            </p>
          </div>

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => {
              const Icon = toolIcon(tool.key);
              return (
                <li key={tool.id}>
                  <Link
                    href={`/tools/${tool.key}`}
                    className="group flex h-full min-h-52 flex-col rounded-[1.5rem] border border-ink/10 bg-white p-6 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-ink/40"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-night-950 text-brand-300">
                      <Icon aria-hidden className="h-5 w-5" />
                    </span>
                    <h3 className="mt-6 text-lg font-bold tracking-tight text-ink">{tool.name}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{tool.description}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink underline decoration-brand-600 underline-offset-4">
                      Try it live
                      <ArrowUpRight
                        aria-hidden
                        className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-12 flex flex-col gap-8 border-t border-ink/15 pt-10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">One-line embed. Works on:</p>
              <ul aria-label="Platforms" className="mt-3 flex flex-wrap gap-2">
                {EMBED_PLATFORMS.map((platform) => (
                  <li
                    key={platform}
                    className="rounded-full border border-ink/20 px-3.5 py-1.5 text-sm font-medium text-ink"
                  >
                    {platform}
                  </li>
                ))}
              </ul>
            </div>
            <PillLink href="/tools" tone="ink">
              Browse all {toolCount > 0 ? `${toolCount} ` : ""}widgets
            </PillLink>
          </div>
        </div>
      </section>

      {/* Real, approved customer notes only (seeded samples are excluded). Renders nothing until there are some. */}
      {testimonials.length > 0 && (
        <section aria-labelledby="notes-heading" className="cv-auto bg-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
            <p className="eyebrow">Customer notes</p>
            <h2 id="notes-heading" className="display-md mt-6 max-w-2xl text-ink">
              Built for the people doing the <span className="serif-accent text-brand-700">growing</span>
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {testimonials.map((review) => (
                <figure key={review.id} className="flex h-full flex-col rounded-[1.5rem] border border-line bg-canvas p-6">
                  <div className="flex gap-0.5 text-amber-500" role="img" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, star) => (
                      <Star key={star} aria-hidden className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-slate-700">“{review.body}”</blockquote>
                  <figcaption className="mt-6 border-t border-line pt-5 text-sm">
                    <span className="block font-semibold text-ink">{review.authorName}</span>
                    {review.authorRole && <span className="block text-xs text-slate-600">{review.authorRole}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8 · Process */}
      <ProcessSection />

      {/* 9 · YouTube */}
      <YouTubeSection videos={videos} />

      {/* 10 · FAQ (+ FAQPage JSON-LD) */}
      <HomeFaq />

      {/* 11 · Closing CTA */}
      <section aria-labelledby="closing-cta-heading" className="surface-night relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.18),transparent)]" />
          {[48, 36, 24].map((size) => (
            <span
              key={size}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]"
              style={{ width: `${size}rem`, height: `${size}rem` }}
            />
          ))}
        </div>
        <div className="mx-auto max-w-5xl px-4 py-24 text-center sm:px-6 sm:py-32">
          <p className="eyebrow after:h-px after:w-8 after:bg-current after:opacity-70">Let&apos;s talk</p>
          <h2 id="closing-cta-heading" className="display-xl mt-7">
            Have a project in <span className="serif-accent">mind?</span>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl">
            Tell us what you want to build. After a free consultation you get a written proposal and a quote in INR,
            GST included. Or start free with the widget builder, no card needed.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <PillLink href={CONSULTATION_CTA.href} tone="mint">
              {CONSULTATION_CTA.label}
            </PillLink>
            <PillLink href={START_FREE_CTA.href} tone="outline-light">
              {START_FREE_CTA.label}
            </PillLink>
          </div>
          <div className="mt-9 flex flex-col items-center justify-center gap-x-8 gap-y-3 text-sm text-white/70 sm:flex-row">
            <span className="inline-flex items-center gap-2">
              <Clock aria-hidden className="h-4 w-4 text-brand-300" /> {SUPPORT_HOURS}
            </span>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`inline-flex items-center gap-2 ${NIGHT_LINK}`}>
              <Mail aria-hidden className="h-4 w-4 text-brand-300" /> {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
