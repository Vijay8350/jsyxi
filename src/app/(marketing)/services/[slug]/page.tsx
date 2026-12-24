import { serviceScopes } from "@/lib/service-scopes";
import { PageSchema } from "@/components/seo/page-schema";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/page-metadata";
import { ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import { createElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { prisma } from "@/lib/db";
import { serviceIcon } from "@/lib/services/icons";
import { SERVICE_KEYWORDS } from "@/lib/service-keywords";
import { CONSULTATION_CTA, PROJECT_STEPS, indefiniteArticle } from "@/lib/site-facts";
import { ButtonLink } from "@/components/ui/button";
import { ArticleBody, DualCta, FaqList, TechBackdrop } from "@/components/marketing/sections";
import { Reveal } from "@/components/marketing/reveal";

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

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

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const scope = serviceScopes[service.slug];
  const keyword = SERVICE_KEYWORDS[service.slug];
  const heading = keyword?.h1 ?? service.title;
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
      <section className="relative isolate overflow-hidden border-b border-line bg-hero-grid">
        <TechBackdrop className="-z-10" preload />
        <div aria-hidden className="animate-float absolute -left-20 top-6 -z-10 h-72 w-72 rounded-full bg-brand-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" /> All services
          </Link>
          <Reveal className="mt-5 max-w-3xl">
            <span className="animate-float flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-700/20">
              {createElement(serviceIcon(service.icon), { className: "h-7 w-7" })}
            </span>
            <div className="mt-5">
              <p className="section-kicker">Development service · {service.title}</p>
              <h1 className="mt-3 text-[clamp(2.3rem,8.5vw,4.25rem)] font-extrabold leading-[1.03] tracking-[-0.045em] text-ink">
                {heading}
              </h1>
              {service.tagline && <p className="mt-4 text-lg font-semibold text-brand-700">{service.tagline}</p>}
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{service.summary}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={consultationHref} size="lg" className="w-full rounded-full sm:w-auto">
                  {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href={quoteHref} variant="secondary" size="lg" className="w-full rounded-full sm:w-auto">
                  Request a quote
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <ArticleBody body={service.description} />
          </Reveal>

          <Reveal delay={120} className="md:col-span-1">
            <div className="premium-card rounded-2xl p-6 md:sticky md:top-24">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">What&apos;s included</h2>
              <ul className="mt-4 space-y-2.5">
                {service.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href={consultationHref} className="mt-6 w-full">
                {CONSULTATION_CTA.label} <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How a project works */}
      <section aria-labelledby="process-heading" className="border-y border-line bg-white/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <h2 id="process-heading" className="text-2xl font-bold text-ink">How a project works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROJECT_STEPS.map((step, i) => (
              <li key={step.title} className="premium-card rounded-2xl p-5">
                <span className="font-mono text-xs font-bold tracking-widest text-brand-700">0{i + 1}</span>
                <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {scope && (
        <section className="mx-auto max-w-4xl px-4 py-14">
          <h2 className="text-2xl font-bold text-ink">Planning your project</h2>
          <p className="mt-2 text-slate-600">Use this example to prepare your brief. We confirm deliverables, support and timing in the written quote.</p>
          <dl className="mt-5 divide-y divide-line">
            {["What to bring", "Example deliverables", "Handover check"].map((label, i) => (
              <div key={label} className="grid gap-2 py-4 sm:grid-cols-[12rem_1fr]">
                <dt className="font-semibold text-ink">{label}</dt><dd className="text-slate-700">{scope[i]}</dd>
              </div>
            ))}
          </dl>
          <Link href={"/blog/" + scope[3]} className="font-medium text-brand-800 underline">Read our {service.title} planning guide</Link>
        </section>
      )}

      {playbooks.length > 0 && (
        <section aria-labelledby="playbooks-heading" className="mx-auto max-w-4xl px-4 pb-14">
          <h2 id="playbooks-heading" className="text-2xl font-bold text-ink">Example project plans</h2>
          <p className="mt-2 text-slate-600">Illustrative plans that show how we would approach a similar project.</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {playbooks.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/case-studies/${p.slug}`}
                  className="premium-card group flex h-full flex-col rounded-2xl p-5"
                >
                  <span className="font-semibold text-ink group-hover:text-brand-800">{p.title}</span>
                  {p.excerpt && <span className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</span>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-700">
                    Read the plan <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 pb-16">
        <h2 id="faq-heading" className="mb-6 text-2xl font-bold text-ink">Frequently asked questions</h2>
        <FaqList items={faqs} />
      </section>

      {others.length > 0 && (
        <section className="cv-auto border-t border-line bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-xl font-bold text-ink">Explore more services</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o, i) => {
                return (
                  <Reveal key={o.id} delay={(i % 3) * 80}>
                    <Link
                      href={`/services/${o.slug}`}
                      className="premium-card group flex h-full flex-col rounded-2xl p-5"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                        {createElement(serviceIcon(o.icon), { className: "h-5 w-5" })}
                      </span>
                      <h3 className="mt-4 font-semibold text-ink">{SERVICE_KEYWORDS[o.slug]?.anchor ?? o.title}</h3>
                      <p className="mt-1 flex-1 text-sm text-slate-500">{o.summary}</p>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <DualCta
        title={`Planning ${indefiniteArticle(service.title)} ${service.title} project?`}
        description="Book a free consultation. We'll review what you have and follow up with a written proposal and quote in INR, GST included."
        primary={{ href: consultationHref, label: CONSULTATION_CTA.label }}
        secondary={{ href: quoteHref, label: "Request a quote" }}
      />
    </>
  );
}
