import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code2, Receipt, ShieldCheck, Store } from "lucide-react";
import { StatTile } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { DualCta, SectionHeading } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";
import { businessInfo } from "@/lib/business-info";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { CONSULTATION_CTA, START_FREE_CTA } from "@/lib/site-facts";

export const metadata: Metadata = pageMetadata(
  "/about",
  "About us",
  "jsyxi builds Shopify stores, ecommerce sites and custom software for clients, and runs its own no-code widget platform and the Crazy Deals app for Shopify.",
);

const PRINCIPLES = [
  {
    icon: Store,
    title: "Client projects",
    body: "We build Shopify stores, ecommerce websites, CRMs and custom business software for clients.",
  },
  {
    icon: Code2,
    title: "Our own products",
    body: "We build and run the jsyxi widget platform and the Crazy Deals app for Shopify.",
  },
  {
    icon: Receipt,
    title: "Written quotes in INR",
    body: "Every project gets a written quote in INR, GST included, after a free consultation.",
  },
  {
    icon: ShieldCheck,
    title: "Clear limits and billing",
    body: "Widget plan limits, billing steps and how we count views are documented before you publish.",
  },
];

export default function AboutPage() {
  const info = businessInfo();
  const operator = info.name || "our team";
  const location = info.location || "India";

  return (
    <>
      <PageSchema path="/about" name="About jsyxi" type="AboutPage" />
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div className="bg-hero-grid absolute inset-0 -z-20" aria-hidden />
        <div
          className="absolute -left-24 top-16 -z-10 h-72 w-72 rounded-full bg-brand-300/35 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -right-20 top-0 -z-10 h-96 w-96 rounded-full bg-emerald-300/25 blur-3xl"
          aria-hidden
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-24">
          <div className="text-center lg:text-left">
            <Reveal>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
                About jsyxi
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-6 text-[clamp(2.5rem,10vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.05em] text-ink">
                Who <span className="animate-gradient text-gradient-brand">we are</span>
              </h1>
            </Reveal>
            <Reveal delay={150}>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 lg:mx-0">
                jsyxi is run by {operator} in {location}. We build Shopify stores, ecommerce sites and custom
                software for clients, and we build our own products: the jsyxi widget platform and the Crazy Deals
                app for Shopify.
              </p>
            </Reveal>
            <Reveal delay={220}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <ButtonLink href={CONSULTATION_CTA.href} size="lg" className="w-full rounded-full px-7 sm:w-auto">
                  {CONSULTATION_CTA.label}{" "}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </ButtonLink>
                <ButtonLink
                  href={START_FREE_CTA.href}
                  variant="secondary"
                  size="lg"
                  className="w-full rounded-full px-7 sm:w-auto"
                >
                  {START_FREE_CTA.label}
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120} className="relative mx-auto w-full max-w-2xl lg:max-w-none">
            <div className="tech-feature-visual relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-emerald-300/15 bg-[#071311] shadow-2xl shadow-emerald-950/20 sm:rounded-[2rem]">
              <Image
                src="/tech-growth-visual.png"
                alt="Illustration of connected commerce tools: reviews, leads and storefront analytics"
                fill
                preload
                quality={50}
                sizes="(max-width: 1024px) 92vw, 52vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/90 to-transparent" />
              <div className="tech-scan-line absolute inset-x-0 top-0 h-px bg-emerald-200/80" aria-hidden />
            </div>
          </Reveal>
        </div>
      </section>

      {/* What we do */}
      <section className="cv-auto mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Stock photography: no caption, so nothing implies who is pictured. */}
          <Reveal className="image-frame relative aspect-[4/5] rounded-[2rem] sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src={MARKETING_IMAGES.workspace.src}
              alt={MARKETING_IMAGES.workspace.alt}
              fill
              sizes="(max-width: 1024px) 92vw, 42vw"
              className="object-cover"
            />
          </Reveal>
          <Reveal delay={100}>
            <p className="section-kicker">What we do</p>
            <h2 className="mt-5 text-4xl font-bold tracking-[-0.04em] text-ink sm:text-5xl">
              Development projects and our own products
            </h2>
            <div className="mt-7 space-y-5 text-[17px] leading-relaxed text-slate-600">
              <p>
                For clients, we design and build{" "}
                <Link href="/services/shopify-development" className="font-medium text-brand-800 underline">Shopify stores</Link>,{" "}
                <Link href="/services/ecommerce-development" className="font-medium text-brand-800 underline">ecommerce websites</Link>,{" "}
                <Link href="/services/custom-crm-development" className="font-medium text-brand-800 underline">CRMs</Link> and{" "}
                <Link href="/services/software-development" className="font-medium text-brand-800 underline">custom business software</Link>.
                Each project starts with a free consultation and a written quote in INR, GST included.
              </p>
              <p>
                We also build and run the jsyxi widget platform: reviews, forms, popups, countdowns, WhatsApp chat and
                more, each with a live preview and a one-line embed. You can use it free and set it up yourself, or
                ask us to install and configure it for you.
              </p>
              <p className="font-medium text-ink">
                You can see every service on our <Link href="/services" className="text-brand-800 underline">services page</Link>,
                and try any widget in the <Link href="/tools" className="text-brand-800 underline">widget catalogue</Link> before
                you sign up.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-line bg-white/75">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <Reveal>
              <StatTile label="Embed code" value="1 line" hint="For each published widget" />
            </Reveal>
            <Reveal delay={80}>
              <StatTile label="Live preview" value="Free" hint="No signup needed" tone="green" />
            </Reveal>
            <Reveal delay={160}>
              <StatTile label="Built in" value="India" hint="INR pricing · GST invoices" tone="amber" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="cv-auto mx-auto max-w-6xl px-4 py-20">
        <SectionHeading title="How we work" description="What you can expect whether you hire us or use the platform yourself." />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((v, index) => {
            const Icon = v.icon;
            return (
              <Reveal key={v.title} delay={(index % 4) * 70}>
                <div className="premium-card h-full rounded-2xl p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-semibold text-ink">{v.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{v.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="team" className="cv-auto border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <p className="section-kicker">Who runs jsyxi</p>
            <h2 className="mt-3 text-3xl font-bold text-ink">What we build and publish</h2>
            {/* Owner: add founder / team bios here once they are ready to publish. */}
            <p className="mt-4 leading-7 text-slate-700">
              {info.name ? <>jsyxi is operated by {info.name} in {location}. </> : null}
              We build client projects and our own products. On our blog we publish setup guides and worked examples,
              and our example projects explain design choices using illustrative scenarios.
            </p>
            <p className="mt-4 leading-7 text-slate-700">
              We also publish Crazy Deals under our other brand, Glowfinch. Shopify merchants use it to set up
              discounts, bundles and gifts. Its subscription is managed through Shopify.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <ButtonLink href="/shopify">Explore Crazy Deals</ButtonLink>
              <Link href="/contact" className="font-medium text-brand-800 underline">Contact our team</Link>
            </div>
          </div>
          <Image src="/crazy-deals/bundle.jpg" alt="Crazy Deals bundle builder and editor" width={1600} height={900} className="rounded-2xl" />
        </div>
      </section>

      <DualCta
        title="Have a project, or want to try the platform?"
        description="Book a free consultation for a Shopify, ecommerce or software project, or start free with the widget builder."
        primary={{ href: CONSULTATION_CTA.href, label: CONSULTATION_CTA.label }}
        secondary={{ href: START_FREE_CTA.href, label: START_FREE_CTA.label }}
      />
    </>
  );
}
