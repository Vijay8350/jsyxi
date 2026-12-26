import Link from "next/link";
import { Plus } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { CONSULTATION_CTA, EMBED_PLATFORMS, SUPPORT_HOURS } from "@/lib/site-facts";

const platforms = EMBED_PLATFORMS.filter((p) => p !== "Custom storefronts");

/** The visible questions; the FAQPage JSON-LD is built from exactly these. */
export const HOME_FAQ = [
  {
    q: "How much does a project cost?",
    a: "Every project is quoted individually. After a free consultation we send a written proposal with the scope and a quote in INR, GST included, so you know the cost before any work starts.",
  },
  {
    q: "How long will my project take?",
    a: "It depends on the scope. Your written proposal sets out the timeline and the milestones we build in, so you know what to expect before we start.",
  },
  {
    q: "Should I use a widget or get a custom build?",
    a: "If you need a standard feature such as reviews, a WhatsApp chat button, an enquiry form or a popup, a no-code widget is the quickest route: build one free and embed it with one line of code. If you need something specific to your business, such as a custom Shopify theme, a CRM or inventory software, book a free consultation and we will scope a custom build.",
  },
  {
    q: "Can you work with my existing website or store?",
    a: `Yes. We can improve, customise or migrate an existing Shopify store, ecommerce site or web app. jsyxi widgets also embed on the site you already have, including ${platforms.join(", ")} and custom storefronts.`,
  },
  {
    q: "Do you offer support after launch?",
    a: `Yes. After launch we hand over and walk your team through everything. Ongoing support is optional and can be included in your proposal. Our hours are ${SUPPORT_HOURS}.`,
  },
] as const;

export function HomeFaq() {
  return (
    <section aria-labelledby="home-faq-heading" className="cv-auto surface-cream">
      <JsonLd
        id="home-faq-schema"
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQ.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <p className="eyebrow">FAQ</p>
          <h2 id="home-faq-heading" className="display-lg mt-6">
            Questions, <span className="serif-accent">answered</span>
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-slate-600">
            Anything else? Ask us on a free consultation call.
          </p>
          <Link
            href={CONSULTATION_CTA.href}
            className="mt-5 inline-flex min-h-11 items-center text-base font-semibold text-ink underline decoration-brand-600 decoration-2 underline-offset-[6px] hover:decoration-ink"
          >
            {CONSULTATION_CTA.label}
          </Link>
        </div>
        <div className="border-t border-ink/15">
          {HOME_FAQ.map((item) => (
            <details key={item.q} className="group border-b border-ink/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-6 text-lg font-bold tracking-tight text-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-700 sm:text-xl [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/20 transition-transform duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-night-950 group-open:text-brand-300"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pr-14 leading-relaxed text-slate-700">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
