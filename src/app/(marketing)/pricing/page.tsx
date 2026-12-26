import Link from "next/link";
import { PageSchema } from "@/components/seo/page-schema";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata, pageSummary } from "@/lib/page-metadata";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Check, Gauge, Headphones, Plus, WandSparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { PricingTable, type PricingPlan } from "@/components/marketing/pricing-table";
import { DualCta, PageHero } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { SUPPORT_HOURS } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/pricing",
  "Pricing",
  "Simple, transparent pricing in INR (incl. GST). Start free forever, or upgrade for unlimited widgets, more monthly views and no jsyxi branding.",
);

const FAQ = [
  {
    q: "Is there really a free plan?",
    a: "Yes. The Free plan is free forever: up to 3 live widgets and 1,000 monthly views, no credit card required. Upgrade only when you outgrow it.",
  },
  {
    q: "How do upgrades work?",
    a: "Choose a plan, sign up and confirm your request. Our team will contact you about payment and activation.",
  },
  {
    q: "Are prices inclusive of GST?",
    a: "All prices shown are in Indian Rupees and are inclusive of 18% GST. You can view invoices in your workspace.",
  },
  {
    q: "What counts as a view?",
    a: "A view is counted once per visitor per page load of a published widget, after excluding bots and duplicate views within a 30-minute window.",
  },
  {
    q: "What happens if I exceed my monthly views?",
    a: "On a paid plan your widgets keep working past your monthly views: the jsyxi badge comes back and your dashboard suggests an upgrade. They pause only if they reach three times your plan's views, until the next billing month. On the Free plan, widgets pause once the 1,000 monthly views are used, and come back at the start of the next month or as soon as you upgrade. Your dashboard warns you before that happens.",
  },
  {
    q: "Is there a limit on how many widgets I can use?",
    a: "No, not on paid plans: every paid plan includes unlimited widgets, so you only choose by monthly views. A fair-use cap of 1,000 live widgets per workspace applies. The Free plan includes up to 3 live widgets.",
  },
  {
    q: "Can I switch or cancel any time?",
    a: "Request cancellation through support. You keep paid access until the end of your term unless refunded. You can request a full refund within seven days of your workspace’s first subscription payment.",
  },
];

const PRICING_PROMISES = [
  { icon: WandSparkles, title: "Start free", detail: "No credit card required" },
  { icon: Gauge, title: "Unlimited widgets", detail: "On every paid plan" },
  { icon: Headphones, title: "Email support", detail: SUPPORT_HOURS },
];

const AGENCY_FEATURES = [
  "Store & landing-page design",
  "Widget setup & installation",
  "Lead-gen & CRM automation",
  "Conversion-rate optimisation",
  "Monthly growth retainers",
  "Priority support & reporting",
];

const CONSULTATION = { href: "/contact?mode=consultation#contact-form", label: "Book a free consultation" };
const PAGE_URL = `${SITE_URL}/pricing`;

/**
 * The global :focus-visible outline in globals.css is unlayered, so only `!`
 * utilities can recolour it (mint reads on night) or keep pills round.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";
const PILL_FOCUS = "[&_.rounded-full:focus-visible]:rounded-full!";
/** `.eyebrow` with a matching trailing rule, for centred headings. */
const CENTRED_EYEBROW = "eyebrow justify-center after:h-px after:w-8 after:bg-current after:opacity-70";

/** Integer paise → schema.org price string in rupees, without float arithmetic (INV-9). */
function priceInRupees(paise: number | null): string {
  if (!paise || paise <= 0) return "0";
  const rupees = Math.floor(paise / 100);
  const rest = paise % 100;
  return rest === 0 ? String(rupees) : `${rupees}.${String(rest).padStart(2, "0")}`;
}

/** Accessible FAQ accordion on native <details>: keyboard-operable with no JS. */
function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-ink/15">
      {items.map((item) => (
        <details key={item.q} className="group border-b border-ink/15">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-6 text-lg font-semibold tracking-tight text-ink transition-colors hover:text-brand-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700 sm:text-xl [&::-webkit-details-marker]:hidden">
            {item.q}
            <span
              aria-hidden
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/25 transition duration-300 group-open:rotate-45 group-open:border-brand-700 group-open:bg-brand-700 group-open:text-white motion-reduce:transition-none"
            >
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 pr-14 leading-relaxed text-slate-700">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export default async function PricingPage() {
  const plansRaw = await prisma.plan.findMany({
    where: { status: "active" },
    orderBy: { sortOrder: "asc" },
  });

  const plans: PricingPlan[] = plansRaw.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    isFree: p.isFree,
    priceAmount: p.priceAmount,
    annualDiscount: p.annualDiscount,
    maxWidgets: p.maxWidgets,
    maxMonthlyViews: p.maxMonthlyViews,
    brandingRemovable: p.brandingRemovable,
    prioritySupport: p.prioritySupport,
    freeInstallation: p.freeInstallation,
  }));

  // One Offer per active plan, read from the database (names and prices are never hardcoded).
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${PAGE_URL}#software`,
    name: "jsyxi widgets",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/tools`,
    mainEntityOfPage: { "@id": `${PAGE_URL}#webpage` },
    publisher: { "@id": ORGANIZATION_ID },
    offers: plansRaw.map((plan) => {
      const price = plan.isFree ? "0" : priceInRupees(plan.priceAmount);
      return {
        "@type": "Offer",
        name: `${plan.name} plan`,
        url: `${PAGE_URL}#plans`,
        price,
        priceCurrency: plan.priceCurrency,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: plan.priceCurrency,
          billingDuration: plan.billingInterval === "annual" ? "P1Y" : "P1M",
          valueAddedTaxIncluded: true,
        },
      };
    }),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${PAGE_URL}#faq`,
    isPartOf: { "@id": `${PAGE_URL}#webpage` },
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <PageSchema path="/pricing" name="Website widget pricing" description={pageSummary("/pricing")} />
      {plansRaw.length > 0 && <JsonLd id="pricing-software-schema" data={softwareSchema} />}
      <JsonLd id="pricing-faq-schema" data={faqSchema} />
      <PageHero
        badge="Transparent pricing · no surprises"
        title="Pricing that grows with you"
        accent="with you"
        description="Start free and upgrade only when you're ready. Every plan includes the full widget builder, live preview, and one-line embed."
        primary={{ href: "#plans", label: "Compare plans" }}
        secondary={CONSULTATION}
        note="All prices are GST-inclusive and shown in INR."
      />

      {/* Pricing assurances */}
      <section aria-label="Pricing assurances" className="surface-cream border-b border-ink/10">
        <ul className="mx-auto grid max-w-7xl px-4 sm:grid-cols-3 sm:px-6">
          {PRICING_PROMISES.map((promise, index) => {
            const Icon = promise.icon;
            return (
              <li
                key={promise.title}
                className={cn(
                  "flex items-center gap-4 py-6 sm:py-8",
                  index > 0 && "border-t border-ink/10 sm:border-l sm:border-t-0 sm:pl-8",
                )}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night-950 text-brand-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{promise.title}</span>
                  <span className="block text-sm text-slate-600">{promise.detail}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Plans */}
      <section
        id="plans"
        aria-labelledby="plans-heading"
        className={cn("surface-cream scroll-mt-24", PILL_FOCUS)}
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className={CENTRED_EYEBROW}>Plans</p>
            <h2 id="plans-heading" className="display-md mt-5">
              Start free, upgrade <span className="serif-accent">when you&apos;re ready</span>
            </h2>
          </div>
          <Reveal>
            {plans.length > 0 ? (
              <PricingTable plans={plans} />
            ) : (
              <p className="py-16 text-center text-slate-600">
                Plans are being updated — please check back shortly.
              </p>
            )}
          </Reveal>
        </div>
      </section>

      {/* Agency packages */}
      <section
        aria-labelledby="agency-packages-heading"
        className={cn("surface-night relative isolate overflow-hidden", NIGHT_FOCUS)}
      >
        <div
          className="pointer-events-none absolute -left-36 top-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <Reveal>
              <div>
                <p className="eyebrow">Done-for-you</p>
                <h2 id="agency-packages-heading" className="display-md mt-5">
                  Agency packages, built around your next <span className="serif-accent">growth stage.</span>
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-white/75">
                  Need more than software? Our in-house agency designs, builds, installs and optimises your store and
                  campaigns end-to-end. Packages are tailored to your goals and quoted after a free consultation — no
                  fixed shelf price, because no two growth plans are alike.
                </p>
                <ul className="mt-8 grid gap-x-6 gap-y-3.5 border-t border-white/10 pt-8 sm:grid-cols-2">
                  {AGENCY_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-[15px] text-white/85">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-300/15 text-brand-300">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink href={CONSULTATION.href} variant="mint" size="lg" className="w-full rounded-full px-7 sm:w-auto">
                    {CONSULTATION.label}{" "}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink href="/services" variant="outlineLight" size="lg" className="w-full rounded-full px-7 sm:w-auto">
                    Explore services
                  </ButtonLink>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <figure className="relative min-h-[330px] overflow-hidden rounded-[2rem] border border-white/10 bg-night-900 shadow-2xl shadow-black/30 sm:min-h-[460px]">
                <Image
                  src={MARKETING_IMAGES.workspace.src}
                  alt={MARKETING_IMAGES.workspace.alt}
                  fill
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover transition duration-700 ease-out hover:scale-[1.025] motion-reduce:transition-none"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/10 to-transparent"
                  aria-hidden="true"
                />
                <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-night-950/85 p-4 text-white backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-5">
                  <p className="eyebrow text-[0.7rem]!">Shopify · Ecommerce · Custom software</p>
                  <p className="mt-3 text-lg font-semibold sm:text-xl">
                    Strategy, build, launch and optimisation, working as one system.
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ: the same questions and answers as the FAQPage JSON-LD above. */}
      <section aria-labelledby="pricing-faq-heading" className="surface-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 id="pricing-faq-heading" className="display-md mt-5">
              Pricing <span className="serif-accent">questions</span>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-slate-700">Everything you need to know before you start.</p>
            <Link
              href="/legal/refunds"
              className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-800 underline underline-offset-4 transition-colors hover:text-ink"
            >
              Read the seven-day refund policy <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <Reveal>
            <FaqAccordion items={FAQ} />
          </Reveal>
        </div>
      </section>

      {/* Cream paper behind the night CTA card. `bg-cream`, not `.surface-cream`: that class would recolour the
          card's serif accent to teal. */}
      <div className="bg-cream">
        <DualCta secondary={CONSULTATION} />
      </div>
    </>
  );
}
