import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle — small runtime footprint for the memory-constrained host.
  output: "standalone",
  // Bound parallel database reads when generating the entire catalogue.
  experimental: { staticGenerationMaxConcurrency: 2, staticGenerationMinPagesPerWorker: 50 },
  outputFileTracingExcludes: {
    "/*": [
      "./*.pem", "./.env*", "./design-assets/**/*", "./ds-bundle/**/*",
      "./docs/**/*", "./tests/**/*", "./scripts/**/*", "./.design-sync/**/*",
    ],
  },
  // Source is type-checked before it reaches the small deployment host. This
  // opt-in avoids repeating that memory-heavy check there; normal builds still
  // fail on TypeScript errors.
  typescript: {
    ignoreBuildErrors: process.env.NEXT_SKIP_BUILD_TYPECHECK === "1",
  },
  // Admin-provided content keeps using plain <img>; curated marketing photography
  // uses Next Image so it receives responsive sizing and format optimization.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-*",
      },
      {
        // YouTube video thumbnails in the home page "Watch how we work" section.
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
    // Next 16 requires the allow-list; 50 is used by decorative backgrounds.
    qualities: [50, 75],
    // Optimised variants change only when the source changes: cache them for 7 days.
    minimumCacheTTL: 604800,
  },
  poweredByHeader: false,
  // Crawlers on this list get metadata in <head> instead of streamed. Setting it replaces Next's
  // default list, so this is that default (next/dist/shared/lib/router/utils/html-bots.js, 16.2)
  // plus the AI search/answer crawlers, which read raw HTML and do not run JavaScript.
  htmlLimitedBots: new RegExp(
    [
      "[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare",
      "quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog",
      "Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight",
      "GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User",
      "CCBot|Amazonbot|meta-externalagent|DuckAssistBot|MistralAI-User|YouBot|cohere-ai",
    ].join("|"),
    "i",
  ),
  async headers() {
    return [
      {
        // Everything, including the embed loader, widget pages, APIs and media.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No widget uses geolocation (the store locator embeds a Google Maps search).
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), browsing-topics=()",
          },
        ],
      },
      {
        // First-party pages only. Customers frame /e/<key> and call /embed, /api
        // (embed config, forms, stats, view beacon, media) from their own sites.
        source: "/((?!e/|embed/|api/|_next/).*)",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
      {
        source: "/:area(admin|app)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/e/:key",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // robots.txt lets crawlers fetch the loader and widget config (so widget content on
        // customer sites can be rendered and indexed there); the responses themselves are not pages.
        source: "/embed/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/api/embed/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // Generated article art: file names are stable per slug, so cache for a week.
        source: "/:dir(blog-covers|blog-figures|case-study-covers|crazy-deals)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        source: "/:file(og\\.png|og\\.jpg|jsyxi-mark\\.png|tech-growth-visual\\.png)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
