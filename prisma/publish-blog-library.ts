import { SHOPIFY_POSTS } from "./blog-library-shopify";
import { PrismaClient } from "../src/generated/prisma";
import { BLOG_LIBRARY } from "./blog-library";

const prisma = new PrismaClient();

async function main() {
  const posts = process.argv.includes("--crazy-deals") ? SHOPIFY_POSTS : BLOG_LIBRARY;
  const slugs = posts.map((post) => post.slug);
  const existing = await prisma.contentItem.findMany({
    where: { slug: { in: slugs } },
    select: {
      slug: true,
      type: true,
      title: true,
      excerpt: true,
      body: true,
      coverImage: true,
      status: true,
      publishedAt: true,
    },
  });
  const collisions = existing.filter((item) => item.type !== "blog");

  if (collisions.length > 0) {
    throw new Error(
      [
        "Refusing to publish because these slugs belong to non-blog content:",
        ...collisions.map(
          (item) => `  ${item.slug} (${item.type}: ${item.title})`,
        ),
      ].join("\n"),
    );
  }

  // Only write posts that are new or actually differ. Every write bumps
  // updatedAt (which feeds dateModified and the sitemap), so re-running the
  // script on an unchanged library must not touch any row.
  const existingBySlug = new Map(existing.map((item) => [item.slug, item]));
  const changed = posts.filter((post) => {
    const current = existingBySlug.get(post.slug);
    if (!current) return true;
    return !(
      current.title === post.title &&
      current.excerpt === post.excerpt &&
      current.body === post.body &&
      current.coverImage === post.coverImage &&
      current.status === "published" &&
      current.publishedAt?.getTime() === new Date(post.publishedAt).getTime()
    );
  });

  if (process.argv.includes("--check")) {
    console.log(
      `Preflight passed: ${posts.length} posts, ${existing.length} existing blog records, no slug collisions; ${changed.length} would be written.`,
    );
    return;
  }

  const published = changed.length
    ? await prisma.$transaction(
        changed.map((post) =>
          prisma.contentItem.upsert({
            where: { slug: post.slug },
            update: {
              type: "blog",
              title: post.title,
              excerpt: post.excerpt,
              body: post.body,
              coverImage: post.coverImage,
              status: "published",
              publishedAt: new Date(post.publishedAt),
            },
            create: {
              type: "blog",
              title: post.title,
              slug: post.slug,
              excerpt: post.excerpt,
              body: post.body,
              coverImage: post.coverImage,
              status: "published",
              publishedAt: new Date(post.publishedAt),
            },
          }),
        ),
      )
    : [];

  console.log(
    `Published or updated ${published.length} blog posts; ${posts.length - published.length} already current.`,
  );
  for (const post of published) console.log(`  /blog/${post.slug}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
