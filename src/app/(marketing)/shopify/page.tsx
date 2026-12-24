import { PageSchema } from "@/components/seo/page-schema";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Check } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import { APP_STORE_URL, DEAL_GUIDES } from "@/lib/crazy-deals";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LeadForm } from "@/components/marketing/lead-form";
import { CrazyDealsPreview } from "@/components/marketing/crazy-deals-preview";
import { Reveal } from "@/components/marketing/reveal";

const summary = pageMetadata(
  "/shopify", "Crazy Deals for Shopify | Volume Discounts & Bundles",
  "Explore Crazy Deals by Glowfinch for Shopify. Set quantity discounts, mix-and-match bundles, BOGO offers, free gifts and cart shipping goals.",
);
const preview = { url: "/crazy-deals/quantity.jpg", width: 1600, height: 900, alt: DEAL_GUIDES[0].alt };
export const metadata = {
  ...summary,
  openGraph: { ...summary.openGraph, images: [preview] },
  twitter: { ...summary.twitter, images: [preview] },
};

export const revalidate = 300;

export default async function ShopifyPage() {
  const posts = await prisma.contentItem.findMany({
    where: { type: "blog", status: "published", slug: { in: DEAL_GUIDES.map(g => g.slug) } },
    select: { slug: true },
  });
  return (
    <>
      <PageSchema path="/shopify" name="Crazy Deals for Shopify" />
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div className="bg-hero-grid absolute inset-0 -z-20" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:py-24">
          <div>
            <div className="flex items-center gap-3">
              <Image src="/crazy-deals/icon.jpg" width={54} height={54} alt="" className="rounded-2xl shadow-sm" />
              <div><p className="font-semibold text-ink">Crazy Deals by Glowfinch</p>
                <p className="text-sm text-slate-600">Shopify app · Free plan available</p></div>
            </div>
            <h1 className="mt-6 text-[clamp(2.5rem,5vw,4.25rem)] font-extrabold leading-[1.04] tracking-[-0.05em] text-ink">
              Volume discounts and bundles <span className="text-gradient-brand">for Shopify</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Show shoppers what they save when they buy more. Use Crazy Deals to set up quantity breaks, build-your-own bundles, free gifts and shipping goals.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={APP_STORE_URL} size="lg" className="rounded-full px-5">View on Shopify App Store <ArrowUpRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="#install-help" size="lg" variant="secondary" className="rounded-full px-5">Get setup help</ButtonLink>
            </div>
            <p className="mt-4 text-sm text-slate-600">We publish Crazy Deals under our other brand, Glowfinch. Install and manage the app through Shopify. Its plans are separate from jsyxi widget subscriptions.</p>
            <p className="mt-3 text-sm text-slate-600">
              Looking for a Shopify store built or customised? See our{" "}
              <Link href="/services/shopify-development" className="font-medium text-brand-800 underline">Shopify development service</Link>.
            </p>
          </div>
          <CrazyDealsPreview />
        </div>
      </section>

      {posts.length > 0 && (
        <section id="guides" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
          <p className="section-kicker">Shopify merchant guides</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Which offer fits your store?</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {DEAL_GUIDES.map(guide => {
              const post = posts.find(p => p.slug === guide.slug);
              if (!post) return null;
              return (
                <Link key={post.slug} href={"/blog/" + post.slug} className="group grid grid-cols-[1fr_auto] items-center gap-2 py-6 sm:grid-cols-[10rem_1fr_auto] sm:gap-6">
                  <span className="text-sm font-semibold text-brand-700">{guide.label}</span>
                  <span className="col-start-1 text-lg font-medium text-ink group-hover:text-brand-700 sm:col-start-2">{guide.question}</span>
                  <ArrowRight className="col-start-2 row-span-2 row-start-1 h-5 w-5 text-brand-700 sm:col-start-3 sm:row-span-1" aria-hidden />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 py-14 sm:px-6 md:grid-cols-2">
          <Image src="/crazy-deals/theme.jpg" width={1600} height={900} sizes="(min-width:768px) 48vw, 94vw"
            className="rounded-2xl" alt="Crazy Deals theme blocks and storefront appearance settings" />
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-ink">Place the offer in your theme</h2>
            <p className="mt-4 leading-7 text-slate-600">Create an offer in Crazy Deals, add its block in the Shopify theme editor, then test a qualifying cart at checkout. You can check sales for each offer in the app.</p>
            <p className="mt-4 leading-7 text-slate-600">For reviews, forms and FAQs, explore our separate <Link href="/tools" className="font-medium text-brand-700 underline">jsyxi widgets</Link>. Follow the <Link href="/help/install-on-shopify" className="font-medium text-brand-700 underline">Shopify embed guide</Link> to add them to your store.</p>
          </div>
        </div>
      </section>

      <section id="install-help" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
        <div className="dark-panel relative overflow-hidden rounded-[1.75rem] px-5 py-10 shadow-2xl shadow-emerald-950/15 sm:rounded-[2rem] sm:px-8 sm:py-12 lg:px-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" aria-hidden />
          <div className="absolute right-16 top-12 h-24 w-24 rounded-full border border-white/10" aria-hidden />
          <div className="relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <Reveal>
              <div>
                <Badge tone="brand">Free install help</Badge>
                <h2 className="mt-5 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
                  We&apos;ll set it up on your store
                </h2>
                <p className="mt-4 leading-relaxed text-white/65">
                  Share your store URL and the offer you have in mind. We can help you place a Crazy Deals block or install a jsyxi widget in your theme.
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    "Personalised widget recommendations",
                    "Hands-on installation on your theme",
                    "Cart and checkout testing tips",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-white/75">
                      <Check className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="rounded-2xl border border-white/60 bg-white p-5 shadow-2xl shadow-black/20 sm:p-8">
                <h3 className="text-lg font-semibold text-ink">Request Shopify install help</h3>
                <p className="mt-1 mb-5 text-sm text-slate-500">
                  Share your store and goals — we&apos;ll take it from there.
                </p>
                <LeadForm
                  source="quote"
                  serviceTopic="shopify"
                  submitLabel="Request install help"
                  pendingText="Sending…"
                  messageLabel="Your store & what you need"
                  messagePlaceholder="Store URL, theme and the offer you want to run…"
                  successTitle="Request received!"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
