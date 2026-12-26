import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import { Clock, IndianRupee, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { businessInfo } from "@/lib/business-info";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { CONSULTATION_CTA, START_FREE_CTA, SUPPORT_HOURS } from "@/lib/site-facts";
import { DualCta } from "@/components/marketing/sections";
import { ServiceStack } from "@/components/marketing/service-stack";
import { MarqueeBand } from "@/components/marketing/home/marquee-band";
import { PillLink } from "@/components/marketing/home/pill-link";
import { ProcessSection } from "@/components/marketing/home/process-section";

export const metadata: Metadata = pageMetadata(
  "/services",
  "Services",
  "Shopify & ecommerce development, custom software & CRM, ERP & inventory software, cloud & server setup, mobile apps, and SEO & digital marketing by the jsyxi team.",
);

// Dynamic + on-demand revalidated when an admin edits services.
export const revalidate = 300;

const CHIP =
  "inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-medium text-white/80";

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { status: "published" },
    orderBy: { sortOrder: "asc" },
  });
  const { location } = businessInfo();

  return (
    <>
      <PageSchema path="/services" name="Services" type="CollectionPage" />

      {/* Hero */}
      <section className="surface-night relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_70%_35%,#000_15%,transparent_70%)]" />
          <div className="absolute -right-48 -top-48 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.2),transparent)]" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:pb-24 lg:pt-20">
          <div>
            <p className="eyebrow">Development services</p>
            <h1 className="mt-7 text-[clamp(2.35rem,10vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] lg:text-[clamp(3.4rem,5vw,4.5rem)]">
              Shopify, ecommerce and <span className="serif-accent">custom software</span> development
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">
              We design, build and maintain Shopify stores, ecommerce sites, CRMs and custom business software. Every
              project gets a written quote in INR, GST included.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <PillLink href={CONSULTATION_CTA.href} tone="mint">
                {CONSULTATION_CTA.label}
              </PillLink>
              <PillLink href="#services" tone="outline-light">
                Explore services
              </PillLink>
            </div>
            <ul aria-label="Good to know" className="mt-10 flex flex-wrap gap-2">
              <li className={CHIP}>
                <IndianRupee aria-hidden className="h-3.5 w-3.5 text-brand-300" /> Written quotes in INR · GST included
              </li>
              {location && (
                <li className={CHIP}>
                  <MapPin aria-hidden className="h-3.5 w-3.5 text-brand-300" /> {location}
                </li>
              )}
              <li className={CHIP}>
                <Clock aria-hidden className="h-3.5 w-3.5 text-brand-300" /> {SUPPORT_HOURS}
              </li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
            {/* Stock photography: no caption that implies who is pictured. */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-white/10 bg-night-800 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] sm:rounded-[2rem]">
              <Image
                src={MARKETING_IMAGES.studio.src}
                alt={MARKETING_IMAGES.studio.alt}
                fill
                preload
                sizes="(max-width: 1024px) 92vw, 46vw"
                className="object-cover"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night-950/70 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-3 rounded-2xl border border-white/10 bg-night-950/90 px-4 py-3 backdrop-blur sm:left-6">
              <p className="text-sm font-semibold text-white">Written quote in INR</p>
              <p className="mt-0.5 text-xs text-white/70">GST included, after a free consultation</p>
            </div>
          </div>
        </div>
      </section>

      <MarqueeBand />

      {/* Services: sticky stack (no overflow-hidden or cv-auto on this section) */}
      <section id="services" aria-labelledby="services-heading" className="surface-night scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16">
            <div>
              <p className="eyebrow">Our services</p>
              <h2 id="services-heading" className="display-lg mt-6">
                What we <span className="serif-accent">build</span>
              </h2>
            </div>
            <p className="max-w-lg text-lg leading-relaxed text-white/70">
              {services.length} services. Pick the one you need, or book a free consultation and we&apos;ll help you
              scope it.
            </p>
          </div>
          <ServiceStack
            services={services}
            className="mt-14 lg:mt-20"
            closingCard={{
              title: "Not sure where to start?",
              body: "Tell us what you want to achieve. On a free consultation call we'll suggest the right service and follow up with a written quote in INR, GST included.",
              cta: CONSULTATION_CTA,
            }}
          />
        </div>
      </section>

      <ProcessSection
        tone="cream"
        title={
          <>
            How a project <span className="serif-accent">works</span>
          </>
        }
        intro="From the first call to launch and handover, with agreed milestones and regular check-ins along the way."
      />

      <DualCta
        title="Hire our team, or build it yourself"
        description="Book a free consultation for a Shopify, ecommerce or software project — or start free with the jsyxi widget builder."
        primary={{ href: CONSULTATION_CTA.href, label: CONSULTATION_CTA.label }}
        secondary={{ href: START_FREE_CTA.href, label: "Start free instead" }}
      />
    </>
  );
}
