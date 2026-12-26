import { PageSchema } from "@/components/seo/page-schema";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Receipt, ShieldCheck, Store } from "lucide-react";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { DualCta, PageHero } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";
import { businessInfo } from "@/lib/business-info";
import { MARKETING_IMAGES } from "@/lib/marketing-images";
import { CONSULTATION_CTA, START_FREE_CTA } from "@/lib/site-facts";
import { OWNER, PORTFOLIO, SOCIAL_LINKS } from "@/lib/social-links";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata(
  "/about",
  "About us",
  "jsyxi builds Shopify stores, ecommerce sites and custom software for clients, and runs its own no-code widget platform and the Crazy Deals app for Shopify.",
);

/**
 * The global :focus-visible outline in globals.css is unlayered, so only `!`
 * utilities can recolour it (mint reads on night) or keep pills round.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";
const PILL_FOCUS = "[&_.rounded-full:focus-visible]:rounded-full!";
const SECTION_WRAP = "mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28";
const TEXT_LINK = "font-semibold text-brand-800 underline underline-offset-4 transition-colors hover:text-ink";
/** Outlined pill link on cream. `.pill-muted` is unlayered, so hover colours need `!`. */
const PILL_LINK =
  "pill pill-muted min-h-11 gap-1.5 transition-colors hover:border-brand-800! hover:text-brand-800!";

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

const FACTS = [
  { label: "Embed code", value: "1 line", hint: "For each published widget" },
  { label: "Live preview", value: "Free", hint: "No signup needed" },
  { label: "Built in", value: "India", hint: "INR pricing · GST invoices" },
];

/** Labels for each product's links. The internal link leads; an external `href` gets its own button. */
const INTERNAL_LABEL: Record<string, string> = { jsyxi: "Browse the widget catalogue" };
const EXTERNAL_LABEL: Record<string, string> = { "crazy-deals": "View on the Shopify App Store" };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}

export default function AboutPage() {
  const info = businessInfo();
  const operator = info.name || "our team";
  const location = info.location || "India";

  return (
    <>
      <PageSchema path="/about" name="About jsyxi" type="AboutPage" />
      <PageHero
        badge="About jsyxi"
        title="Who we are"
        accent="we are"
        description={
          <>
            jsyxi is run by {operator} in {location}. We build Shopify stores, ecommerce sites and custom software for
            clients, and we build our own products: the jsyxi widget platform and the Crazy Deals app for Shopify.
          </>
        }
        primary={CONSULTATION_CTA}
        secondary={START_FREE_CTA}
        points={null}
      />

      {/* What we do */}
      <section aria-labelledby="what-we-do-heading" className={cn("surface-cream", PILL_FOCUS)}>
        <div className={SECTION_WRAP}>
          <Reveal>
            <p className="eyebrow">What we do</p>
            <h2 id="what-we-do-heading" className="display-lg mt-6 max-w-5xl">
              Development projects and <span className="serif-accent">our own products</span>
            </h2>
          </Reveal>

          <div className="mt-14 grid items-start gap-10 lg:mt-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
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
              <div className="space-y-6 text-lg leading-relaxed text-slate-700">
                <p>
                  For clients, we design and build{" "}
                  <Link href="/services/shopify-development" className={TEXT_LINK}>Shopify stores</Link>,{" "}
                  <Link href="/services/ecommerce-development" className={TEXT_LINK}>ecommerce websites</Link>,{" "}
                  <Link href="/services/custom-crm-development" className={TEXT_LINK}>CRMs</Link> and{" "}
                  <Link href="/services/software-development" className={TEXT_LINK}>custom business software</Link>.
                  Each project starts with a free consultation and a written quote in INR, GST included.
                </p>
                <p>
                  We also build and run the jsyxi widget platform: reviews, forms, popups, countdowns, WhatsApp chat and
                  more, each with a live preview and a one-line embed. You can use it free and set it up yourself, or
                  ask us to install and configure it for you.
                </p>
                <p className="font-medium text-ink">
                  You can see every service on our <Link href="/services" className={TEXT_LINK}>services page</Link>,
                  and try any widget in the <Link href="/tools" className={TEXT_LINK}>widget catalogue</Link> before
                  you sign up.
                </p>
              </div>

              <dl className="mt-12 grid gap-8 border-t border-ink/15 pt-8 sm:grid-cols-3 sm:gap-6">
                {FACTS.map((fact) => (
                  <div key={fact.label} className="flex flex-col">
                    <dt className="order-2 mt-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-800">
                      {fact.label}
                    </dt>
                    <dd className="order-1 text-4xl font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-5xl">
                      {fact.value}
                    </dd>
                    <dd className="order-3 mt-1.5 text-sm text-slate-600">{fact.hint}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section
        aria-labelledby="how-we-work-heading"
        className={cn("surface-night relative isolate overflow-hidden", NIGHT_FOCUS)}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-500/10 blur-3xl"
        />
        <div className={SECTION_WRAP}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Our approach</p>
              <h2 id="how-we-work-heading" className="display-md mt-5">
                How we <span className="serif-accent">work</span>
              </h2>
            </div>
            <p className="max-w-md leading-relaxed text-white/70">
              What you can expect whether you hire us or use the platform yourself.
            </p>
          </div>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((v, index) => {
              const Icon = v.icon;
              return (
                <Reveal as="li" key={v.title} delay={(index % 4) * 70} className="h-full">
                  <div className="flex h-full flex-col rounded-[1.75rem] border border-white/10 bg-night-900 p-7 transition-colors duration-300 hover:border-brand-300/40">
                    <div className="flex items-center justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-300/10 text-brand-300">
                        <Icon className="h-6 w-6" aria-hidden />
                      </span>
                      <span className="font-mono text-sm font-bold tracking-[0.2em] text-white/55">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-10 text-xl font-bold tracking-tight text-white">{v.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/70">{v.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Who runs jsyxi */}
      <section id="team" aria-labelledby="team-heading" className={cn("surface-cream", PILL_FOCUS)}>
        <div className={cn(SECTION_WRAP, "grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20")}>
          <div>
            <p className="eyebrow">Who runs jsyxi</p>
            <h2 id="team-heading" className="display-md mt-5">
              What we build and <span className="serif-accent">publish</span>
            </h2>
          </div>
          <div>
            <div className="space-y-5 text-lg leading-relaxed text-slate-700">
              <p>
                {info.name ? <>jsyxi is operated by {info.name} in {location}. </> : null}
                We build client projects and our own products. On our blog we publish setup guides and worked
                examples, and our example projects explain design choices using illustrative scenarios.
              </p>
              <p>
                We also publish Crazy Deals under our other brand, Glowfinch. Shopify merchants use it to set up
                discounts, bundles and gifts. Its subscription is managed through Shopify.
              </p>
            </div>

            {/* Owner card: name, role and LinkedIn only. No bio, photo or years of experience. */}
            <div className="mt-10 flex flex-col gap-5 rounded-[1.75rem] border border-ink/10 bg-white p-6 sm:flex-row sm:items-center sm:p-7">
              <span
                aria-hidden
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-night-950 text-xl font-bold tracking-tight text-brand-300"
              >
                {initials(OWNER.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold tracking-tight text-ink">
                  {OWNER.name} — {OWNER.role}, jsyxi
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  Runs jsyxi and its products: the jsyxi widget platform, Crazy Deals for Shopify and Glowquill.
                </p>
              </div>
              <a
                href={OWNER.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(PILL_LINK, "shrink-0 self-start sm:self-center")}
              >
                LinkedIn profile <ArrowUpRight className="h-4 w-4" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-800" id="follow-us-label">
                Follow us
              </p>
              <ul aria-labelledby="follow-us-label" className="flex flex-wrap gap-2.5">
                {Object.values(SOCIAL_LINKS).map((social) => (
                  <li key={social.href}>
                    <a href={social.href} target="_blank" rel="noopener noreferrer" className={PILL_LINK}>
                      {social.label} <span className="font-normal text-slate-600">{social.handle}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-8">
              <Link href="/contact" className={cn(TEXT_LINK, "inline-flex min-h-11 items-center gap-1.5")}>
                Contact our team <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Our products */}
      <section aria-labelledby="products-heading" className="surface-cream border-t border-ink/10">
        <div className={SECTION_WRAP}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Our products</p>
              <h2 id="products-heading" className="display-md mt-5">
                Built and run by <span className="serif-accent">our team</span>
              </h2>
            </div>
            <p className="max-w-md leading-relaxed text-slate-700">
              Software and a store we build for ourselves, alongside our client work.
            </p>
          </div>

          <ul className="mt-12 grid gap-6 lg:grid-cols-2">
            {PORTFOLIO.map((product, index) => {
              const internal = product.internal;
              const external = /^https?:\/\//.test(product.href) ? product.href : null;
              return (
                <Reveal as="li" key={product.slug} delay={(index % 2) * 100} className="h-full">
                  <article
                    aria-labelledby={`product-${product.slug}`}
                    className={cn("surface-night flex h-full flex-col overflow-hidden rounded-[2rem]", NIGHT_FOCUS)}
                  >
                    <Image
                      src={product.image}
                      alt={`Screenshot of ${product.title}, ${product.kind.toLowerCase()}`}
                      width={1440}
                      height={900}
                      sizes="(min-width: 1280px) 600px, (min-width: 1024px) 46vw, 92vw"
                      className="aspect-[16/10] h-auto w-full border-b border-white/10 object-cover object-top"
                    />
                    <div className="flex flex-1 flex-col p-7 sm:p-9">
                      <p className="eyebrow">{product.kind}</p>
                      <h3 id={`product-${product.slug}`} className="mt-4 text-2xl font-bold tracking-tight">
                        {product.title}
                      </h3>
                      <p className="mt-3 flex-1 leading-relaxed text-white/70">{product.summary}</p>
                      <ul aria-label={`${product.title} highlights`} className="mt-6 flex flex-wrap gap-2">
                        {product.tags.map((tag) => (
                          <li key={tag} className="pill pill-muted">
                            {tag}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8 flex flex-wrap gap-3">
                        {internal && (
                          <ButtonLink href={internal} variant="mint" className="h-11 rounded-full px-6">
                            {INTERNAL_LABEL[product.slug] ?? `Explore ${product.title}`}{" "}
                            <ArrowRight className="h-4 w-4" aria-hidden />
                          </ButtonLink>
                        )}
                        {external && (
                          <a
                            href={external}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              buttonVariants({ variant: internal ? "outlineLight" : "mint" }),
                              "h-11 rounded-full px-6",
                            )}
                          >
                            {EXTERNAL_LABEL[product.slug] ?? `Visit ${product.title}`}{" "}
                            <ArrowUpRight className="h-4 w-4" aria-hidden />
                            <span className="sr-only">(opens in a new tab)</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Cream paper behind the night CTA card. `bg-cream`, not `.surface-cream`: that class would recolour the
          card's serif accent to teal. */}
      <div className="bg-cream">
        <DualCta
          title="Have a project, or want to try the platform?"
          accent="try the platform?"
          description="Book a free consultation for a Shopify, ecommerce or software project, or start free with the widget builder."
          primary={{ href: CONSULTATION_CTA.href, label: CONSULTATION_CTA.label }}
          secondary={{ href: START_FREE_CTA.href, label: START_FREE_CTA.label }}
        />
      </div>
    </>
  );
}
