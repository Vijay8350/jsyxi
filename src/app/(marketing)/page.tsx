import { PageSchema } from "@/components/seo/page-schema";
import { sampleReviewBodies } from "@/lib/public-reviews";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Code2,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { SERVICE_KEYWORDS } from "@/lib/service-keywords";
import { CONSULTATION_CTA, EMBED_PLATFORMS, START_FREE_CTA } from "@/lib/site-facts";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toolIcon } from "@/lib/tools/icons";
import { DualCta, SectionHeading } from "@/components/marketing/sections";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { Reveal } from "@/components/marketing/reveal";
import { TechNetwork } from "@/components/marketing/tech-network";

const HOME_TITLE = "No-Code Website Widgets & Shopify Agency in India | jsyxi";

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

const STEPS = [
  {
    icon: MousePointerClick,
    number: "01",
    title: "Choose a widget",
    body: "Choose a template for your goal, from collecting enquiries to showing reviews.",
  },
  {
    icon: Code2,
    number: "02",
    title: "Customise and preview",
    body: "Shape the copy, colours and behaviour while the live preview updates beside you.",
  },
  {
    icon: BarChart3,
    number: "03",
    title: "Publish, learn, improve",
    body: "Embed one line, track real views, and keep refining without another development cycle.",
  },
];

/** Agency services featured on the home page (linked individually, not just widget setup). */
const FEATURED_SERVICES = [
  "shopify-development",
  "ecommerce-development",
  "software-development",
  "custom-crm-development",
] as const;

export default async function HomePage() {
  const [tools, toolCount, testimonials] = await Promise.all([
    prisma.tool.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
      take: 8,
      select: {
        id: true,
        key: true,
        name: true,
        description: true,
      },
    }),
    publishedToolCount(),
    prisma.siteTestimonial.findMany({
      where: { approved: true, featured: true, body: { notIn: sampleReviewBodies } },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
  ]);

  return (
    <>
      <PageSchema path="/" name="No-code website widgets and Shopify, ecommerce and software development" />
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div className="bg-hero-grid absolute inset-0 -z-20" aria-hidden />
        <div className="absolute -left-52 -top-48 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-200/50 blur-3xl" aria-hidden />
        <div className="absolute -right-48 top-20 -z-10 h-[32rem] w-[32rem] rounded-full bg-emerald-200/40 blur-3xl" aria-hidden />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:gap-14 sm:px-6 sm:py-20 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:py-16">
          <div className="relative z-10 text-center lg:text-left">
            <Reveal>
              <Badge tone="brand" className="mx-auto rounded-full bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur lg:mx-0">
                <Sparkles className="h-3.5 w-3.5" />
                {`${toolCount > 0 ? `${toolCount} no-code widgets` : "No-code widgets"} · Shopify & software development`}
              </Badge>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mx-auto mt-7 max-w-2xl text-[clamp(2.3rem,9.5vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.05em] text-ink sm:text-[3.4rem] lg:mx-0 lg:text-[3.85rem]">
                Grow your website with{" "}
                <span className="text-gradient-brand">ready-made widgets or a custom build.</span>
              </h1>
            </Reveal>
            <Reveal delay={150}>
              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-xl lg:mx-0">
                Launch no-code widgets yourself in minutes, free. Or hire our team to build your Shopify store,
                ecommerce site or custom software.
              </p>
            </Reveal>
            <Reveal delay={220}>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <ButtonLink href={START_FREE_CTA.href} size="lg" className="w-full rounded-full px-7 sm:w-auto">
                  {START_FREE_CTA.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </ButtonLink>
                <ButtonLink
                  href={CONSULTATION_CTA.href}
                  variant="secondary"
                  size="lg"
                  className="w-full rounded-full px-7 sm:w-auto"
                >
                  {CONSULTATION_CTA.label}
                </ButtonLink>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> No credit card
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Free plan forever
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Written project quotes in INR
                </span>
              </div>
            </Reveal>
          </div>

          <div className="relative lg:-mr-10">
            <ProductShowcase tools={tools.map(tool => tool.key)} />
          </div>
        </div>
      </section>

      <section className="border-b border-line/70 bg-white/75 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 md:grid-cols-4">
          {[
            { value: "Live preview", label: "before you publish", icon: Zap },
            { value: toolCount > 0 ? String(toolCount) : "No-code", label: "conversion widgets", icon: Sparkles },
            { value: "1 line", label: "to embed anywhere", icon: Code2 },
            { value: "Protected", label: "from bots & duplicates", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex min-w-0 items-center gap-2.5 border-line/70 px-2 py-3.5 odd:border-r [&:nth-child(-n+2)]:border-b sm:gap-3 sm:px-3 sm:py-4 md:border-r md:last:border-r-0 md:[&:nth-child(-n+2)]:border-b-0"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{item.value}</p>
                  <p className="text-xs text-slate-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden border-b border-line/70 bg-white/60 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 sm:px-6">
          <p className="hidden shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 sm:block">
            Works where you sell
          </p>
          <div className="integration-rail min-w-0 flex-1" role="list" aria-label="Compatible commerce platforms">
            <div className="integration-rail-track">
              {[...EMBED_PLATFORMS, ...EMBED_PLATFORMS].map((name, index) => (
                <span
                  key={`${name}-${index}`}
                  role={index < EMBED_PLATFORMS.length ? "listitem" : undefined}
                  aria-hidden={index >= EMBED_PLATFORMS.length}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-500"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400 shadow-[0_0_12px_rgba(45,212,191,0.7)]" />
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="cv-auto mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow="The toolkit"
          title="Choose a widget to try"
          description="Open any widget to test a template, change its colours and preview it on mobile."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool, index) => {
            const Icon = toolIcon(tool.key);
            return (
              <Reveal key={tool.id} delay={(index % 4) * 70}>
                <Link
                  href={`/tools/${tool.key}`}
                  className="premium-card group relative flex h-full min-h-48 flex-col overflow-hidden rounded-2xl p-5 sm:min-h-52"
                >
                  <span
                    aria-hidden
                    className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-100/70 blur-2xl transition-transform duration-500 group-hover:scale-125"
                  />
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="relative mt-5 font-semibold text-ink">{tool.name}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-500 line-clamp-3">
                    {tool.description}
                  </p>
                  <span className="relative mt-auto inline-flex items-center gap-1 pt-5 text-xs font-semibold text-brand-700">
                    Try it live
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-8 text-center">
          <ButtonLink href="/tools" variant="secondary" className="rounded-full">
            Explore the full toolkit <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </Reveal>
      </section>

      <aside aria-label="Shopify app" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Link href="/shopify" className="group flex flex-wrap items-center gap-5 rounded-3xl border border-orange-100 bg-[#fff6ef] p-6 sm:p-8">
          <Image src="/crazy-deals/icon.jpg" alt="" width={64} height={64} className="rounded-2xl shadow-sm" />
          <div className="min-w-0 flex-auto">
            <h2 className="text-xl font-bold tracking-tight text-ink">Crazy Deals for Shopify</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">Offer quantity discounts, mix-and-match bundles and free gifts on your store.</p>
          </div>
          <span className="inline-flex items-center gap-2 font-semibold text-brand-800">Explore the app <ArrowRight className="h-4 w-4" /></span>
        </Link>
      </aside>

      <section className="cv-auto dark-panel relative overflow-hidden py-20 text-white sm:py-28">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.07)_1px,transparent_0)] bg-[size:30px_30px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <div>
            <Reveal>
              <p className="section-kicker !text-emerald-300">From idea to live</p>
              <h2 className="mt-5 text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
                Add a widget in three steps.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">
                Try a template for free. Create an account when you are ready to publish.
              </p>
            </Reveal>
            <div className="mt-9 grid gap-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 80}>
                    <div className="group flex gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm transition duration-300 hover:border-emerald-300/30 hover:bg-white/[0.08]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-300 text-emerald-950">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-semibold">{step.title}</h3>
                          <span className="text-[10px] font-semibold tracking-[0.2em] text-white/25">{step.number}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/50">{step.body}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
          <Reveal delay={120} y={24}>
            <p className="mb-3 text-center text-xs font-medium text-white/75">Demo dashboard · All numbers and status indicators are examples</p>
            <TechNetwork />
          </Reveal>
        </div>
      </section>

      <section className="cv-auto mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="image-frame relative aspect-[4/3] rounded-[2rem]">
              {/* Stock photography: the caption must not imply who is pictured. */}
              <Image
                src={MARKETING_IMAGES.team.src}
                alt={MARKETING_IMAGES.team.alt}
                fill
                sizes="(max-width: 1024px) 92vw, 46vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-slate-950/55 p-4 text-white backdrop-blur-md">
                <p className="text-sm font-semibold">Design, build and launch</p>
                <p className="mt-1 text-xs text-white/70">Shopify, ecommerce and custom software</p>
              </div>
            </div>
            <div className="glass-panel absolute -bottom-6 -right-2 rounded-2xl p-4 sm:right-6">
              <p className="text-2xl font-bold text-brand-700">Done for you</p>
              <p className="mt-0.5 text-xs text-slate-500">when you&apos;d rather hand it over</p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <p className="section-kicker">Development services</p>
            <h2 className="mt-5 text-4xl font-bold tracking-[-0.04em] text-ink sm:text-5xl">
              Need a store or software built?
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Our team builds Shopify stores, ecommerce websites, CRMs and custom business software, and can install
              and configure your widgets too. Every project starts with a free consultation and a written quote in
              INR, GST included.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {FEATURED_SERVICES.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/services/${slug}`}
                    className="group flex min-h-11 items-center gap-2.5 text-sm font-medium text-slate-700 transition-colors hover:text-brand-800"
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="underline decoration-line underline-offset-4 group-hover:decoration-brand-400">
                      {SERVICE_KEYWORDS[slug].anchor}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={CONSULTATION_CTA.href} size="lg" className="rounded-full px-7">
                {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/services" variant="secondary" size="lg" className="rounded-full px-7">
                See all services
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="cv-auto border-y border-line/70 bg-white/70 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
              eyebrow="Customer notes"
              title="Built for the people doing the growing"
              description="Simple enough to launch today. Capable enough to stay with you as the business grows."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {testimonials.map((review, index) => (
                <Reveal key={review.id} delay={index * 80}>
                  <figure className="premium-card flex h-full flex-col rounded-2xl p-6">
                    <div className="flex gap-0.5 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: review.rating }).map((_, star) => (
                        <Star key={star} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-slate-700">
                      “{review.body}”
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                        {review.authorName
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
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

      <DualCta
        title="Your next growth idea can be live today."
        description="Start free with the widget builder, or book a free consultation for a Shopify, ecommerce or software project."
      />
    </>
  );
}
