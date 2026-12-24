import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight, ArrowUpRight, Compass, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { serviceIcon } from "@/lib/services/icons";
import { CONSULTATION_CTA, PROJECT_STEPS, START_FREE_CTA } from "@/lib/site-facts";
import { ButtonLink } from "@/components/ui/button";
import { DualCta } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";

export const metadata: Metadata = pageMetadata(
  "/services",
  "Services",
  "Shopify & ecommerce development, custom software & CRM, ERP & inventory software, cloud & server setup, mobile apps, and SEO & digital marketing by the jsyxi team.",
);

// Dynamic + on-demand revalidated when an admin edits services.
export const revalidate = 300;

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { status: "published" },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <PageSchema path="/services" name="Services" type="CollectionPage" />
      {/* Animated hero */}
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div className="bg-hero-grid absolute inset-0 -z-20" aria-hidden />
        <div className="absolute -left-24 top-8 -z-10 h-72 w-72 rounded-full bg-brand-300/35 blur-3xl" aria-hidden />
        <div className="absolute -right-16 top-24 -z-10 h-80 w-80 rounded-full bg-emerald-300/25 blur-3xl" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:py-24">
          <div className="text-center lg:text-left">
            <Reveal>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" /> Development services
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mx-auto mt-6 max-w-2xl text-[clamp(2.3rem,9vw,3.75rem)] font-extrabold leading-[1.04] tracking-[-0.05em] text-ink lg:mx-0">
                Shopify, ecommerce and{" "}
                <span className="animate-gradient text-gradient-brand">custom software development</span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600 lg:mx-0">
                We design, build and maintain Shopify stores, ecommerce sites, CRMs and custom business software.
                Every project gets a written quote in INR, GST included.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <ButtonLink href={CONSULTATION_CTA.href} size="lg" className="w-full rounded-full px-7 sm:w-auto">
                  {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" aria-hidden />
                </ButtonLink>
                <ButtonLink
                  href="#services"
                  variant="secondary"
                  size="lg"
                  className="w-full rounded-full px-7 sm:w-auto"
                >
                  Explore services
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <Reveal delay={140} className="relative mx-auto w-full max-w-2xl lg:max-w-none">
            {/* Stock photography: no caption that implies who is pictured. */}
            <div className="image-frame relative aspect-[4/3] rounded-[1.75rem] sm:aspect-[5/4] sm:rounded-[2rem]">
              <Image
                src={MARKETING_IMAGES.studio.src}
                alt={MARKETING_IMAGES.studio.alt}
                fill
                preload
                sizes="(max-width: 1024px) 92vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
            </div>
            <div className="glass-panel absolute -bottom-5 left-3 rounded-2xl px-4 py-3 sm:left-6">
              <p className="text-sm font-semibold text-ink">Written quote in INR</p>
              <p className="mt-0.5 text-xs text-slate-500">GST included, after a free consultation</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services grid */}
      <section id="services" className="cv-auto mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-ink">What we build</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            {services.length} services. Pick the one you need, or book a free consultation and we&apos;ll help you
            scope it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const Icon = serviceIcon(s.icon);
            return (
              <Reveal key={s.id} delay={(i % 3) * 90}>
                <Link
                  href={`/services/${s.slug}`}
                  className="premium-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6"
                >
                  {/* gradient wash on hover */}
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 -top-px h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-500 to-emerald-400 transition-transform duration-300 group-hover:scale-x-100" />
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-ink">{s.title}</h3>
                  {s.tagline && <p className="mt-1 text-sm font-medium text-brand-600">{s.tagline}</p>}
                  <p className="mt-3 flex-1 text-sm text-slate-600">{s.summary}</p>
                  {s.features.length > 0 && (
                    <ul className="mt-4 space-y-1.5">
                      {s.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                    Learn more
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </Reveal>
            );
          })}

          <Reveal delay={(services.length % 3) * 90}>
            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-700 ring-1 ring-brand-100">
                <Compass className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">Not sure where to start?</h3>
              <p className="mt-3 flex-1 text-sm text-slate-600">
                Tell us what you want to achieve. On a free consultation call we&apos;ll suggest the right service and
                follow up with a written quote in INR, GST included.
              </p>
              <ButtonLink href={CONSULTATION_CTA.href} className="mt-6 w-full rounded-full">
                {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section className="cv-auto dark-panel relative overflow-hidden border-y border-emerald-950/40">
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full border border-white/5" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Reveal>
              <p className="section-kicker !text-emerald-300">Our process</p>
              <h2 className="mt-5 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">How a project works</h2>
            </Reveal>
            <ol className="mt-8 grid gap-3 sm:grid-cols-2">
              {PROJECT_STEPS.map((s, i) => (
                <Reveal key={s.title} as="li" delay={i * 70}>
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.055] p-5 backdrop-blur-sm transition-colors duration-300 hover:border-emerald-300/30 hover:bg-white/[0.08]">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold tracking-widest text-emerald-300">0{i + 1}</span>
                      <span className="h-px flex-1 bg-gradient-to-r from-emerald-300/35 to-transparent" aria-hidden />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/65">{s.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal delay={100} className="tech-feature-visual relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-emerald-300/15 bg-slate-950 shadow-2xl shadow-black/25 sm:rounded-[2rem]">
              <Image
                src="/tech-growth-visual.png"
                alt="A connected digital system linking storefront, customer and analytics tools"
                fill
                quality={50}
                sizes="(max-width: 1024px) 92vw, 52vw"
                className="object-cover"
              />
              <div className="tech-scan-line absolute inset-x-0 top-0 h-px bg-emerald-200/80" aria-hidden />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-slate-950/65 p-4 text-white backdrop-blur-md sm:inset-x-6 sm:bottom-6">
                <p className="text-sm font-semibold">Agreed milestones, regular check-ins</p>
                <p className="mt-1 text-xs text-white/65">From the first call to launch and handover.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <DualCta
        title="Hire our team, or build it yourself"
        description="Book a free consultation for a Shopify, ecommerce or software project — or start free with the jsyxi widget builder."
        primary={{ href: CONSULTATION_CTA.href, label: CONSULTATION_CTA.label }}
        secondary={{ href: START_FREE_CTA.href, label: "Start free instead" }}
      />
    </>
  );
}
