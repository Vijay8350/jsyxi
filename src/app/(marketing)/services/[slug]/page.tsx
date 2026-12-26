import { serviceScopes } from "@/lib/service-scopes";
import { PageSchema } from "@/components/seo/page-schema";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/page-metadata";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import { createElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { serviceIcon } from "@/lib/services/icons";
import { SERVICE_KEYWORDS } from "@/lib/service-keywords";
import { CONSULTATION_CTA, PROJECT_STEPS, indefiniteArticle } from "@/lib/site-facts";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { ArticleBody, DualCta } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

/**
 * The global :focus-visible outline in globals.css is unlayered, so only `!`
 * utilities can recolour it (mint reads on night) or keep pills and cards round.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";
const PILL_FOCUS = "[&_.rounded-full:focus-visible]:rounded-full!";
const CARD_FOCUS = "focus-visible:rounded-[1.75rem]!";
const SECTION_WRAP = "mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28";

function getService(slug: string) {
  return prisma.service.findFirst({ where: { slug, status: "published" } });
}

export async function generateStaticParams() {
  const rows = await prisma.service.findMany({ where: { status: "published" }, select: { slug: true } });
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return { title: "Service not found" };
  return pageMetadata("/services/" + encodeURIComponent(slug), s.title, s.summary);
}

/** Honest, generic FAQs: no prices, durations, SLAs or ownership promises. */
function serviceFaqs(title: string) {
  return [
    {
      q: `How much does ${indefiniteArticle(title)} ${title} project cost?`,
      a: "It depends on the scope. After a free consultation you get a written quote in INR, GST included, so you know the cost before any work starts.",
    },
    {
      q: "How long does it take?",
      a: "That depends on the scope too. The written proposal sets out the milestones and a timeline for your project.",
    },
    {
      q: "Can you work with my existing site or system?",
      a: "Yes. In the consultation we review what you already have and recommend whether to extend it, integrate with it or replace part of it.",
    },
    {
      q: "Do you offer support after launch?",
      a: "Yes, optionally. Ongoing support can be included in the proposal if you want it.",
    },
  ];
}

/** Splits a heading so its last word can be set in the serif accent. */
function splitLastWord(text: string): [lead: string, last: string] {
  const trimmed = text.trim();
  const i = trimmed.lastIndexOf(" ");
  return i === -1 ? ["", trimmed] : [trimmed.slice(0, i + 1), trimmed.slice(i + 1)];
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

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const scope = serviceScopes[service.slug];
  const keyword = SERVICE_KEYWORDS[service.slug];
  const heading = keyword?.h1 ?? service.title;
  const [headingLead, headingAccent] = splitLastWord(heading);
  const tags = keyword?.tags ?? [];
  const quoteHref = `/contact?service=${encodeURIComponent(service.slug)}#contact-form`;
  const consultationHref = `/contact?mode=consultation&service=${encodeURIComponent(service.slug)}#contact-form`;
  const faqs = serviceFaqs(service.title);

  const [others, playbookRows] = await Promise.all([
    prisma.service.findMany({
      where: { status: "published", NOT: { id: service.id } },
      orderBy: { sortOrder: "asc" },
    }),
    keyword?.playbooks.length
      ? prisma.contentItem.findMany({
          where: { type: "case_study", status: "published", slug: { in: keyword.playbooks } },
          select: { slug: true, title: true, excerpt: true },
        })
      : Promise.resolve([]),
  ]);
  // Keep the curated order from SERVICE_KEYWORDS.
  const playbooks = (keyword?.playbooks ?? [])
    .map((s) => playbookRows.find((row) => row.slug === s))
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  const url = `${SITE_URL}/services/${service.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": url + "#service",
        name: heading,
        serviceType: service.title,
        description: service.summary,
        provider: { "@id": ORGANIZATION_ID },
        areaServed: { "@type": "Country", name: "India" },
        url,
      },
      {
        "@type": "FAQPage",
        "@id": url + "#faq",
        url,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <PageSchema path={"/services/" + slug} name={service.title} parent="Services" />
      <JsonLd id="service-json-ld" data={structuredData} />

      {/* Hero */}
      <section aria-labelledby="service-heading" className={cn("surface-night relative isolate overflow-hidden", NIGHT_FOCUS)}>
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-500/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-8 sm:px-6 sm:pb-24 sm:pt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16 lg:pb-28">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-sm text-white/70">
                <li>
                  <Link href="/" className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden className="text-white/40">/</li>
                <li>
                  <Link href="/services" className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-white">
                    Services
                  </Link>
                </li>
                <li aria-hidden className="text-white/40">/</li>
                <li>
                  <span aria-current="page" className="font-medium text-white">
                    {service.title}
                  </span>
                </li>
              </ol>
            </nav>

            <p className="eyebrow mt-8">Development service</p>
            <h1 id="service-heading" className="display-lg mt-6 max-w-4xl text-white">
              {headingLead}
              <span className="serif-accent">{headingAccent}</span>
            </h1>
            {service.tagline && <p className="mt-6 text-lg font-semibold text-brand-300 sm:text-xl">{service.tagline}</p>}
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{service.summary}</p>

            {tags.length > 0 && (
              <ul aria-label={`${service.title} capabilities`} className="mt-8 flex flex-wrap gap-2.5">
                {tags.map((tag) => (
                  <li key={tag} className="pill pill-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={consultationHref} variant="mint" size="lg" className="w-full rounded-full px-7 sm:w-auto">
                {CONSULTATION_CTA.label}{" "}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </ButtonLink>
              <ButtonLink href={quoteHref} variant="outlineLight" size="lg" className="w-full rounded-full px-7 sm:w-auto">
                Request a quote
              </ButtonLink>
            </div>
          </div>

          {/* Decorative: the service icon on a glowing grid panel. */}
          <div
            aria-hidden
            className="glow-panel aspect-[16/11] w-full rounded-[2rem] border border-white/10 sm:aspect-[4/3] lg:aspect-[4/5]"
          >
            <span className="absolute left-1/2 top-1/2 aspect-square h-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]" />
            <span className="absolute left-1/2 top-1/2 aspect-square h-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-300/20" />
            <span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[1.75rem] bg-brand-300 text-night-950 shadow-[0_0_90px_-6px_rgba(94,234,212,0.55)] sm:h-28 sm:w-28">
              {createElement(serviceIcon(service.icon), { className: "h-11 w-11 sm:h-12 sm:w-12", strokeWidth: 1.75 })}
            </span>
            <span className="absolute left-6 top-6 font-mono text-xs uppercase tracking-[0.22em] text-white/55">
              jsyxi / services
            </span>
            <span className="absolute inset-x-6 bottom-6 flex items-center justify-between gap-4 text-sm font-semibold text-white/85">
              {service.title}
              <span className="h-2 w-2 shrink-0 rounded-full bg-brand-300 shadow-[0_0_14px_rgba(94,234,212,0.9)]" />
            </span>
          </div>
        </div>
      </section>

      {/* What's included + overview */}
      <section aria-label={`About ${service.title}`} className={cn("surface-cream", PILL_FOCUS)}>
        <div className={cn(SECTION_WRAP, "grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20")}>
          <Reveal>
            <div className={cn("surface-night rounded-[2rem] p-7 shadow-[0_40px_90px_-50px_rgba(5,14,13,0.7)] sm:p-10", NIGHT_FOCUS)}>
              <p className="eyebrow">Scope</p>
              <h2 className="display-md mt-5">
                {/* `!`: inside a cream section the unlayered cream accent colour would win. */}
                What&apos;s <span className="serif-accent text-brand-300!">included</span>
              </h2>
              <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {service.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 py-4 text-[15px] leading-snug text-white/85">
                    <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-300/15 text-brand-300">
                      <Check className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm leading-relaxed text-white/70">
                Your written proposal sets out the final scope, timeline and quote.
              </p>
              <ButtonLink href={consultationHref} variant="mint" className="mt-6 h-11 w-full rounded-full px-6 sm:w-auto">
                {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <p className="eyebrow">Overview</p>
            <h2 className="display-md mt-5">
              About this <span className="serif-accent">service</span>
            </h2>
            {/* Brand-800 links keep AA contrast on cream (the Markdown default is brand-600). */}
            <div className="mt-8 [&_a]:text-brand-800 [&_a:hover]:text-ink [&_p]:text-lg [&_p]:leading-relaxed">
              <ArticleBody body={service.description} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* How a project works */}
      <section aria-labelledby="process-heading" className="surface-cream border-t border-ink/10">
        <div className={SECTION_WRAP}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Process</p>
              <h2 id="process-heading" className="display-md mt-5">
                How a project <span className="serif-accent">works</span>
              </h2>
            </div>
            <p className="max-w-md leading-relaxed text-slate-700">
              From the first call to launch, in four steps. Every quote is in INR, GST included.
            </p>
          </div>
          <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECT_STEPS.map((step, i) => (
              <li key={step.title} className="border-t-2 border-ink pt-6">
                <span className="block text-[clamp(3.25rem,6vw,4.75rem)] font-extrabold leading-none tracking-[-0.05em] text-brand-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-xl font-bold tracking-tight text-ink">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-700">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {scope && (
        <section aria-labelledby="planning-heading" className={cn("surface-cream border-t border-ink/10", PILL_FOCUS)}>
          <div className={cn(SECTION_WRAP, "grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20")}>
            <div>
              <p className="eyebrow">Plan ahead</p>
              <h2 id="planning-heading" className="display-md mt-5">
                Planning your <span className="serif-accent">project</span>
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-slate-700">
                Use this example to prepare your brief. We confirm deliverables, support and timing in the written quote.
              </p>
              <Link
                href={"/blog/" + scope[3]}
                className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-800 underline underline-offset-4 transition-colors hover:text-ink"
              >
                Read our {service.title} planning guide <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <dl className="border-t border-ink/15">
              {["What to bring", "Example deliverables", "Handover check"].map((label, i) => (
                <div key={label} className="grid gap-2 border-b border-ink/15 py-6 sm:grid-cols-[11rem_1fr] sm:gap-8">
                  <dt className="pt-1 text-xs font-bold uppercase tracking-[0.18em] text-brand-800">{label}</dt>
                  <dd className="text-lg leading-relaxed text-ink">{scope[i]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {playbooks.length > 0 && (
        <section aria-labelledby="playbooks-heading" className="surface-cream border-t border-ink/10">
          <div className={SECTION_WRAP}>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="eyebrow">Examples</p>
                <h2 id="playbooks-heading" className="display-md mt-5">
                  Example project <span className="serif-accent">plans</span>
                </h2>
              </div>
              <p className="max-w-md leading-relaxed text-slate-700">
                Illustrative plans that show how we would approach a similar project.
              </p>
            </div>
            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {playbooks.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/case-studies/${p.slug}`}
                    className={cn(
                      "group flex h-full flex-col rounded-[1.75rem] border border-ink/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-brand-700/40 hover:shadow-[0_30px_70px_-40px_rgba(11,23,22,0.45)] motion-reduce:transform-none motion-reduce:transition-none sm:p-8",
                      CARD_FOCUS,
                    )}
                  >
                    <span className="pill pill-muted self-start">Example plan</span>
                    <h3 className="mt-6 text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-brand-800">
                      {p.title}
                    </h3>
                    {p.excerpt && <p className="mt-3 line-clamp-3 leading-relaxed text-slate-600">{p.excerpt}</p>}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-sm font-semibold text-brand-800">
                      Read the plan{" "}
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQ: the same questions and answers as the FAQPage JSON-LD above. */}
      <section aria-labelledby="faq-heading" className="surface-cream border-t border-ink/10">
        <div className={cn(SECTION_WRAP, "grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20")}>
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-heading" className="display-md mt-5">
              Frequently asked <span className="serif-accent">questions</span>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-slate-700">
              Anything else?{" "}
              <Link
                href={quoteHref}
                className="font-semibold text-brand-800 underline underline-offset-4 transition-colors hover:text-ink"
              >
                Ask us about your project
              </Link>
              .
            </p>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="more-services-heading" className="cv-auto surface-cream border-t border-ink/10">
          <div className={SECTION_WRAP}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">More services</p>
                <h2 id="more-services-heading" className="display-md mt-5">
                  Explore more <span className="serif-accent">services</span>
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-800 underline underline-offset-4 transition-colors hover:text-ink"
              >
                All services <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o, i) => {
                const otherTags = SERVICE_KEYWORDS[o.slug]?.tags ?? [];
                return (
                  <Reveal as="li" key={o.id} delay={(i % 3) * 80}>
                    <Link
                      href={`/services/${o.slug}`}
                      className={cn(
                        "group flex h-full flex-col rounded-[1.75rem] border border-ink/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-700/40 hover:shadow-[0_30px_70px_-40px_rgba(11,23,22,0.45)] motion-reduce:transform-none motion-reduce:transition-none",
                        CARD_FOCUS,
                      )}
                    >
                      <span className="flex items-start justify-between gap-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-950 text-brand-300">
                          {createElement(serviceIcon(o.icon), { className: "h-5 w-5", "aria-hidden": true })}
                        </span>
                        <ArrowUpRight
                          className="h-5 w-5 text-ink/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-800"
                          aria-hidden
                        />
                      </span>
                      <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">
                        {SERVICE_KEYWORDS[o.slug]?.anchor ?? o.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">{o.summary}</p>
                      {otherTags.length > 0 && (
                        <span className="mt-5 flex flex-wrap gap-2">
                          {otherTags.map((tag) => (
                            <span key={tag} className="pill pill-muted">
                              {tag}
                            </span>
                          ))}
                        </span>
                      )}
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Cream paper behind the night CTA card. `bg-cream`, not `.surface-cream`: that class would recolour the
          card's serif accent to teal. */}
      <div className="bg-cream">
        <DualCta
          title={`Planning ${indefiniteArticle(service.title)} ${service.title} project?`}
          accent={service.title}
          description="Book a free consultation. We'll review what you have and follow up with a written proposal and quote in INR, GST included."
          primary={{ href: consultationHref, label: CONSULTATION_CTA.label }}
          secondary={{ href: quoteHref, label: "Request a quote" }}
        />
      </div>
    </>
  );
}
