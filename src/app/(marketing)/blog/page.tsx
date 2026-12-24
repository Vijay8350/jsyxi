import { byline } from "@/lib/article-discovery";
import { DEAL_GUIDES } from "@/lib/crazy-deals";
import { pageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Newspaper, ArrowLeft, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { DualCta } from "@/components/marketing/sections";
import { ContentCover } from "@/components/marketing/content-cover";
import { JsonLd } from "@/components/seo/json-ld";
import {
  BLOG_SECTION_URL,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  blogPageUrl,
  organizationNode,
} from "@/lib/seo";

type SearchParams = { q?: string | string[]; page?: string | string[] };
type BlogProps = { searchParams: Promise<SearchParams> };

const PAGE_SIZE = 24;
const BLOG_DESCRIPTION =
  "Browse practical guides on Shopify discounts, customer reviews, lead generation and website widgets.";

const getPublished = cache(() =>
  prisma.contentItem.findMany({
    where: { type: "blog", status: "published" },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { id: "asc" }],
    select: {
      id: true, title: true, coverImage: true, excerpt: true, slug: true,
      publishedAt: true, author: { select: { name: true } },
    },
  }),
);

function readQuery(q: SearchParams["q"]): string {
  return (typeof q === "string" ? q : "").trim().slice(0, 100);
}

/** 1 for a missing or malformed page number; never below 1. */
function readPage(page: SearchParams["page"]): number {
  const value = typeof page === "string" && /^\d{1,4}$/.test(page) ? Number(page) : 1;
  return Math.max(1, value);
}

function pageHref(page: number, query: string): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

function matching<T extends { slug: string; title: string; excerpt: string | null }>(posts: T[], query: string): T[] {
  if (!query) return posts;
  const words = query.toLowerCase().split(/\s+/);
  return posts.filter(post => {
    const guide = DEAL_GUIDES.find(item => item.slug === post.slug);
    const text = [post.title, post.excerpt, post.slug.replaceAll("-", " "),
      guide && `Crazy Deals ${guide.label} ${guide.question}`].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export async function generateMetadata({ searchParams }: BlogProps): Promise<Metadata> {
  const params = await searchParams;
  const query = readQuery(params.q);
  const page = readPage(params.page);
  const base = pageMetadata("/blog", "Blog", BLOG_DESCRIPTION);

  // Search results are thin, query-driven views: keep them out of the index.
  if (query) return { ...base, robots: { index: false, follow: true } };
  if (page === 1) return base;

  const totalPages = Math.max(1, Math.ceil((await getPublished()).length / PAGE_SIZE));
  const paged = pageMetadata(
    `/blog?page=${page}`,
    `Shopify & Conversion Guides – Page ${page}`,
    `Page ${page} of ${totalPages} of the jsyxi blog: step-by-step guides to Shopify offers, customer reviews, WhatsApp chat, lead forms and website widgets.`,
  );
  return page > totalPages ? { ...paged, robots: { index: false, follow: true } } : paged;
}

function formatDate(d: Date | null): string {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BlogPage({ searchParams }: BlogProps) {
  const params = await searchParams;
  const query = readQuery(params.q);
  const page = readPage(params.page);
  const published = await getPublished();
  const posts = matching(published, query);

  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  if (page > totalPages) notFound();
  const pagePosts = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  // The featured card only leads the first page.
  const featured = page === 1 ? pagePosts[0] : undefined;
  const rest = page === 1 ? pagePosts.slice(1) : pagePosts;
  const firstShown = posts.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastShown = (page - 1) * PAGE_SIZE + pagePosts.length;
  const pageUrl = SITE_URL + pageHref(page, query);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "Blog",
        "@id": `${BLOG_SECTION_URL}#blog`,
        url: BLOG_SECTION_URL,
        name: `${SITE_NAME} blog`,
        description:
          "Practical guides on no-code growth: reviews, lead-gen, popups, countdowns, and conversion tips for online businesses.",
        inLanguage: "en-IN",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        blogPost: pagePosts.map(p => ({ "@id": `${blogPageUrl(p.slug)}#article`, url: blogPageUrl(p.slug), "@type": "BlogPosting", headline: p.title })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: BLOG_SECTION_URL },
          ...(page > 1 && !query
            ? [{ "@type": "ListItem", position: 3, name: `Page ${page}`, item: pageUrl }]
            : []),
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd id="blog-index-json-ld" data={structuredData} />
      <section className="border-b border-line bg-hero-grid">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <p className="section-kicker">jsyxi blog</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Guides for growing your online store
            {page > 1 && <span className="sr-only">, page {page}</span>}
          </h1>
          <form role="search" action="/blog" method="get" className="mt-6 flex max-w-xl gap-2">
            <input
              key={query}
              type="search"
              name="q"
              defaultValue={query}
              maxLength={100}
              aria-label="Search articles"
              placeholder="Search articles by topic"
              className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-3 text-ink focus:outline-brand-700"
            />
            <button className="rounded-full bg-brand-700 px-5 py-3 font-semibold text-white hover:bg-brand-800">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 pb-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="break-words font-semibold text-ink" role="status">
            {query
              ? `${posts.length} of ${published.length} articles matching “${query}”`
              : `All ${published.length} ${published.length === 1 ? "article" : "articles"}`}
            {totalPages > 1 && (
              <span className="font-normal text-slate-500">
                {" "}· showing {firstShown}–{lastShown}, page {page} of {totalPages}
              </span>
            )}
          </p>
          {query && <Link href="/blog" className="font-medium text-brand-700 underline">Show all articles</Link>}
        </div>
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white">
            <EmptyState
              icon={<Newspaper className="h-6 w-6" />}
              title={query ? "No matching articles" : "No posts yet"}
              description={query ? "Try a shorter search or browse the full blog." : "Check back soon for new articles."}
              action={query ? <ButtonLink href="/blog">Browse all articles</ButtonLink> : undefined}
            />
          </div>
        ) : (
          <>
            {featured && (
              <Link
                href={`/blog/${featured.slug}`}
                className="premium-card group grid overflow-hidden rounded-[1.75rem] md:grid-cols-2"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-50 md:aspect-auto">
                  <ContentCover
                    src={featured.coverImage}
                    title={featured.title}
                    fallback="studio"
                    preload
                    sizes="(max-width: 767px) calc(100vw - 2rem), (max-width: 1151px) calc((100vw - 2rem) / 2), 560px"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center p-8">
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand-700">{query ? "Latest match" : "Latest"}</span>
                  <h2 className="mt-2 text-2xl font-bold text-ink group-hover:text-brand-700">{featured.title}</h2>
                  {featured.excerpt && <p className="mt-3 text-slate-600">{featured.excerpt}</p>}
                  <p className="mt-4 text-sm text-slate-600">
                    {byline(featured.author?.name) || "jsyxi"} ·{" "}
                    {formatDate(featured.publishedAt)}
                  </p>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className={`${featured ? "mt-8 " : ""}grid gap-6 md:grid-cols-2 lg:grid-cols-3`}>
                {rest.map((p, index) => (
                  <Link
                    key={p.id}
                    prefetch={false}
                    href={`/blog/${p.slug}`}
                    className="premium-card group flex h-full flex-col overflow-hidden rounded-2xl"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-brand-50">
                      <ContentCover
                        src={p.coverImage}
                        title={p.title}
                        fallback={index % 2 === 0 ? "merchant" : "workspace"}
                        className="transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="font-semibold text-ink group-hover:text-brand-700">{p.title}</h2>
                      {p.excerpt && <p className="mt-2 text-sm text-slate-600 line-clamp-3">{p.excerpt}</p>}
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand-700">
                        Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav aria-label="Blog pages" className="mt-12 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
                {page > 1 && (
                  <Link
                    rel="prev"
                    href={pageHref(page - 1, query)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-white px-4 text-brand-800 hover:border-brand-300"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
                  </Link>
                )}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n =>
                  n === page ? (
                    <span
                      key={n}
                      aria-current="page"
                      className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-brand-700 px-3 text-white"
                    >
                      {n}
                    </span>
                  ) : (
                    <Link
                      key={n}
                      href={pageHref(n, query)}
                      aria-label={`Page ${n}`}
                      className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-line bg-white px-3 text-ink hover:border-brand-300"
                    >
                      {n}
                    </Link>
                  ),
                )}
                {page < totalPages && (
                  <Link
                    rel="next"
                    href={pageHref(page + 1, query)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-white px-4 text-brand-800 hover:border-brand-300"
                  >
                    Next <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </section>

      <DualCta />
    </>
  );
}
