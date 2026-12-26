import type { MetadataRoute } from "next";

// Private surfaces: logged-in panels, APIs, and standalone widget renders.
// The embed loader and the published-widget config stay crawlable, so search engines rendering a
// customer's page can see the widget content (FAQs, reviews, menus) there. The longer
// "/api/embed/" Allow overrides "Disallow: /api/"; the POST-only chat/form endpoints are never fetched.
const allow = ["/", "/api/media/", "/api/embed/", "/embed/", "/llms.txt"];
const disallow = [
  "/admin/",
  "/app/",
  "/api/",
  "/e/",
  // Public account forms send noindex. Crawlers must be able to read it.
];

// AI search and assistant crawlers, named explicitly so the intent is unambiguous: jsyxi wants its
// public pages to be found and cited by ChatGPT, Claude, Perplexity, Gemini, Copilot and others.
// A crawler that matches a named group ignores the "*" group, so each group repeats the same rules.
const AI_CRAWLERS = [
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT browsing on a user's request
  "GPTBot", // OpenAI
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended", // Gemini training/grounding only; AI Overviews follow Googlebot + the Search Console setting
  "Applebot-Extended",
  "Bingbot", // Bing index (also feeds Copilot and ChatGPT search)
  "DuckAssistBot",
  "meta-externalagent",
  "Amazonbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow, disallow },
      { userAgent: AI_CRAWLERS, allow, disallow },
    ],
    sitemap: "https://jsyxi.com/sitemap.xml",
    host: "https://jsyxi.com",
  };
}
