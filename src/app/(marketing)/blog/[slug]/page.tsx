import { searchSnippets } from "@/lib/search-snippets";
import { articleTitles, articleTool, byline, relatedArticles } from "@/lib/article-discovery";
import { APP_STORE_URL, DEAL_GUIDES } from "@/lib/crazy-deals";
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { ArticleBody, DualCta, TechBackdrop } from "@/components/marketing/sections";
import { ContentCover } from "@/components/marketing/content-cover";
import { JsonLd } from "@/components/seo/json-ld";
import {
  BLOG_SECTION_URL,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  SOCIAL_IMAGE,
  WEBSITE_ID,
  absoluteSiteUrl,
  blogPageUrl,
  blogSeoDescription,
  extractFaqEntries,
  organizationNode,
  readingTimeMinutes,
} from "@/lib/seo";

// ISR + on-demand revalidation (admin publish purges this path). New slugs not in
// generateStaticParams render on demand (dynamicParams defaults to true).
export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

// Pixel sizes of the cover files in public/ (checked with sharp). Covers
// rendered by `npm run content:generate-blog-art` come out at 2133×1200; the
// hand-made ones below differ. Unknown paths get no width/height rather than
// a guessed one.
const COVER_SIZES: Record<string, { width: number; height: number }> = {
  "/blog-covers/trust-signals-indian-ecommerce.webp": { width: 1536, height: 1024 },
  "/crazy-deals/icon.jpg": { width: 1200, height: 1200 },
};
const COVERS_1600: ReadonlySet<string> = new Set([
  "/blog-covers/core-web-vitals-lightweight-widgets.webp",
  "/blog-covers/countdown-timers-honest-urgency.webp",
  "/blog-covers/ecommerce-cro-audit-2026.webp",
  "/blog-covers/landing-page-copy-converts.webp",
  "/blog-covers/measure-widget-performance.webp",
  "/blog-covers/popups-without-annoying-visitors.webp",
  "/blog-covers/product-reviews-social-proof.webp",
  "/blog-covers/shopify-conversion-no-redesign.webp",
  "/blog-covers/trust-signals-indian-ecommerce-1600.webp",
  "/blog-covers/whatsapp-widget-playbook-1600.webp",
  "/blog-covers/whatsapp-widget-playbook.webp",
]);

function coverSize(src: string | null | undefined): { width: number; height: number } | undefined {
  if (!src) return undefined;
  if (COVER_SIZES[src]) return COVER_SIZES[src];
  if (COVERS_1600.has(src) || /^\/crazy-deals\/[\w-]+\.jpg$/.test(src)) return { width: 1600, height: 900 };
  if (/^\/blog-covers\/[\w-]+\.webp$/.test(src)) return { width: 2133, height: 1200 };
  return undefined;
}

function coverType(src: string): string | undefined {
  if (src.endsWith(".webp")) return "image/webp";
  if (/\.jpe?g$/.test(src)) return "image/jpeg";
  if (src.endsWith(".png")) return "image/png";
  return undefined;
}

// Agency-topic posts get a service consultation CTA instead of a widget demo.
const SERVICE_CTAS: Record<string, string> = {
  "choosing-shopify-development-agency": "shopify-development",
  "custom-software-vs-saas-for-small-business": "software-development",
  "no-code-vs-custom-development": "software-development",
  "crm-for-small-business-guide": "custom-crm-development",
  "website-to-crm-workflow": "custom-crm-development",
  "choosing-an-ecommerce-platform": "ecommerce-development",
  "keyword-research-for-ecommerce": "digital-marketing-seo",
  "technical-seo-checklist-small-business": "digital-marketing-seo",
  "local-seo-checklist-for-india": "digital-marketing-seo",
};
const SERVICE_PROJECTS: Record<string, string> = {
  "shopify-development": "a Shopify development",
  "ecommerce-development": "an ecommerce website",
  "software-development": "a custom software",
  "custom-crm-development": "a custom CRM",
  "digital-marketing-seo": "an SEO or digital marketing",
};

// A widget demo is only offered when the post title clearly matches a widget.
const TOOL_TOPICS: [RegExp, string][] = [
  [/\bwhatsapp\b/i, "whatsapp"],
  [/\b(chatbots?|ai assistants?|ai chat)\b/i, "chatbot"],
  [/\b(reviews?|testimonials?|social proof|trust signals)\b/i, "reviews"],
  [/\b(countdowns?|urgency|flash sales?)\b/i, "countdown"],
  [/\b(forms?|lead capture|enquiry|enquiries|booking)\b/i, "form"],
  [/\b(faqs?|accordions?)\b/i, "faq"],
  [/\bstore locators?\b/i, "storelocator"],
  [/\binstagram\b/i, "instagram"],
  [/\b(popups?|announcement bars?)\b/i, "popup"],
  [/\b(coupons?|promo codes?)\b/i, "coupon"],
  [/\bcookie consent\b/i, "cookie"],
  [/\bage verification\b/i, "agegate"],
];

const CONSULTATION_HREF = "/contact?mode=consultation#contact-form";

const getPost = cache(async (slug: string) => {
  return prisma.contentItem.findFirst({
    where: { slug, type: "blog", status: "published" },
    include: { author: { select: { name: true } } },
  });
});

export async function generateStaticParams() {
  const items = await prisma.contentItem.findMany({
    where: { type: "blog", status: "published" },
    select: { slug: true },
  });
  return items.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  const title = articleTitles[post.slug] ?? post.title;
  const description = searchSnippets[slug] ?? blogSeoDescription(post.excerpt, post.body);
  const guide = DEAL_GUIDES.find(g => g.slug === slug);
  const size = coverSize(post.coverImage);
  const type = post.coverImage ? coverType(post.coverImage) : undefined;
  const images = post.coverImage
    ? [{ url: post.coverImage, ...size, ...(type ? { type } : {}), alt: guide?.alt ?? `${post.title} cover image` }]
    : [{ ...SOCIAL_IMAGE }];

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "en_IN",
      title,
      description,
      url: `/blog/${post.slug}`,
      siteName: SITE_NAME,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [byline(post.author?.name) || SITE_NAME],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.coverImage ?? SOCIAL_IMAGE.url],
    },
  };
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const pageUrl = blogPageUrl(post.slug);
  const webPageId = `${pageUrl}#webpage`;
  const articleId = `${pageUrl}#article`;
  const imageUrl = absoluteSiteUrl(post.coverImage);
  const description = searchSnippets[slug] ?? blogSeoDescription(post.excerpt, post.body);
  const readingTime = readingTimeMinutes(post.body);
  // Only the Q&A actually rendered on the page is marked up — Google treats
  // FAQ markup for hidden content as a structured-data violation.
  const faqs = extractFaqEntries(post.body);

  const guide = DEAL_GUIDES.find(g => g.slug === slug);
  const serviceSlug = guide ? undefined : SERVICE_CTAS[slug];
  const service = serviceSlug
    ? await prisma.service.findFirst({
        where: { slug: serviceSlug, status: "published" }, select: { slug: true, title: true },
      })
    : null;
  const suggestion = guide || service
    ? undefined
    : articleTool(slug) ?? TOOL_TOPICS.find(([pattern]) => pattern.test(post.title))?.[1];
  const demo = suggestion
    ? await prisma.tool.findFirst({
        where: { key: suggestion, status: "published" }, select: { key: true, name: true },
      })
    : null;

  const related = relatedArticles(slug, await prisma.contentItem.findMany({
    where: { type: "blog", status: "published", NOT: { id: post.id }, ...(guide ? { slug: { in: DEAL_GUIDES.map(g => g.slug) } } : {}) },
    orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
    select: { slug: true, title: true, excerpt: true },
  }));
  const author = byline(post.author?.name);

  const graph: Record<string, unknown>[] = [
    organizationNode(),
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: SITE_NAME,
      url: SITE_URL,
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "WebPage",
      "@id": webPageId,
      url: pageUrl,
      name: post.title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      mainEntity: { "@id": articleId },
      ...(imageUrl ? { primaryImageOfPage: { "@id": `${pageUrl}#primaryimage` } } : {}),
      dateModified: post.updatedAt.toISOString(),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: BLOG_SECTION_URL },
        { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
      ],
    },
    {
      "@type": "BlogPosting",
      "@id": articleId,
      url: pageUrl,
      mainEntityOfPage: { "@id": webPageId },
      headline: post.title,
      description,
      inLanguage: "en-IN",
      wordCount: post.body.trim().split(/\s+/).length,
      ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}),
      dateModified: post.updatedAt.toISOString(),
      author: author
        ? { "@type": "Person", name: author }
        : { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      isPartOf: { "@type": "Blog", "@id": `${BLOG_SECTION_URL}#blog`, name: `${SITE_NAME} blog`, url: BLOG_SECTION_URL },
      ...(imageUrl ? { image: { "@id": `${pageUrl}#primaryimage` } } : {}),
    },
  ];

  if (imageUrl) {
    graph.push({
      "@type": "ImageObject",
      "@id": `${pageUrl}#primaryimage`,
      url: imageUrl,
      contentUrl: imageUrl,
      caption: `${post.title} cover image`,
      ...coverSize(post.coverImage),
    });
  }

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      isPartOf: { "@id": webPageId },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }

  return (
    <>
      <JsonLd id="blog-post-json-ld" data={{ "@context": "https://schema.org", "@graph": graph }} />

      <article>
        <section className="relative isolate overflow-hidden border-b border-line/70 bg-hero-grid">
          <TechBackdrop className="-z-10" />
          <div className="relative mx-auto max-w-3xl px-4 py-14 sm:py-20">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
                <li>
                  <Link href="/" className="hover:text-brand-700">
                    Home
                  </Link>
                </li>
                <li aria-hidden>
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li>
                  <Link href="/blog" className="hover:text-brand-700">
                    Blog
                  </Link>
                </li>
                <li aria-hidden>
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li className="max-w-full truncate font-medium text-slate-700" aria-current="page">
                  {post.title}
                </li>
              </ol>
            </nav>
            <div className="mt-5">
              {guide ? <Link className="section-kicker" href="/shopify#guides">Shopify merchant guides</Link> : <p className="section-kicker">Ideas for better growth</p>}
              <h1 className="mt-3 text-[clamp(2.35rem,8.5vw,4.4rem)] font-extrabold leading-[1.04] tracking-[-0.045em] text-ink">
                {post.title}
              </h1>
              <p className="mt-5 text-sm font-medium text-slate-500">
                {author || <Link href="/about#team" rel="author" className="text-brand-800 underline">jsyxi</Link>}{" · "}
                {post.publishedAt && (
                  <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
                )}
                {" · "}
                {readingTime} min read
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <div className="image-frame relative aspect-[16/9] w-full rounded-[1.35rem] sm:rounded-[1.75rem]">
            <ContentCover
              src={post.coverImage}
              alt={guide?.alt}
              title={post.title}
              fallback="studio"
              preload
              sizes="(max-width: 767px) calc(100vw - 2rem), 736px"
            />
          </div>

          {post.excerpt && (
            <p className="mt-8 text-lg font-medium leading-relaxed text-slate-700">{post.excerpt}</p>
          )}

          <div className="mt-7">
            <ArticleBody body={post.body} />
          </div>

          {guide && (
            <aside className="mt-10 rounded-2xl border border-orange-100 bg-[#fff6ef] p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-800">Shopify app by Glowfinch</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">Crazy Deals: Volume Discounts</h2>
              <p className="mt-2 text-slate-700">Review the available plans and see how the offer looks on a product page before you install.</p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold">
                <a href={APP_STORE_URL} className="rounded-full bg-brand-700 px-5 py-3 text-white hover:bg-brand-800">View on Shopify App Store</a>
                <Link href="/shopify" className="text-brand-800 underline underline-offset-4">See app screenshots</Link>
              </div>
            </aside>
          )}

          {service ? (
            <aside className="mt-10 rounded-2xl bg-brand-50 p-6">
              <h2 className="text-lg font-bold text-brand-900">
                Planning {SERVICE_PROJECTS[service.slug] ?? "a"} project? Book a free consultation
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Tell us about your project and we&apos;ll reply by email with suggested next steps.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
                <Link
                  href={`/contact?mode=consultation&service=${encodeURIComponent(service.slug)}#contact-form`}
                  className="rounded-full bg-brand-700 px-5 py-3 text-white hover:bg-brand-800"
                >
                  Book a free consultation
                </Link>
                <Link href={`/services/${service.slug}`} className="text-brand-800 underline underline-offset-4">
                  About our {service.title} service
                </Link>
              </div>
            </aside>
          ) : demo ? (
            <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-50 p-6">
              <h2 className="text-lg font-bold text-brand-900">Try {demo.name} in the live editor</h2>
              <Link href={"/tools/" + demo.key + "#demo"} className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white">Open live demo</Link>
            </aside>
          ) : !guide ? (
            <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-50 p-6">
              <h2 className="text-lg font-bold text-brand-900">Want help putting this into practice?</h2>
              <Link href={CONSULTATION_HREF} className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white">Book a free consultation</Link>
            </aside>
          ) : null}

          {related.length > 0 && (
            <aside className="mt-14 border-t border-line pt-8">
              <h2 className="text-lg font-bold text-ink">Keep reading</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/blog/${item.slug}`}
                      className="premium-card group flex h-full flex-col rounded-xl p-4"
                    >
                      <span className="font-semibold text-ink group-hover:text-brand-700">{item.title}</span>
                      {item.excerpt && (
                        <span className="mt-2 line-clamp-3 text-sm text-slate-500">{item.excerpt}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </article>

      {!guide && <DualCta />}
    </>
  );
}
