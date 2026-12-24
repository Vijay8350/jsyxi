import { DEAL_GUIDES, APP_STORE_URL } from "../src/lib/crazy-deals.ts";
// Exercise a local production build using a disposable, seeded test database.
// No provider requests or external website requests. These tests insert synthetic rows.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import next from "next";
import { PrismaClient } from "../src/generated/prisma/index.js";

const target = new URL(process.env.DATABASE_URL);
assert.equal(target.hostname, "127.0.0.1");
assert.equal(target.pathname, "/jsyxi_test");
process.env.MAIL_TRANSPORT = "log";
process.env.NODE_ENV = "production";
const db = new PrismaClient();
const app = next({ dev: false, hostname: "127.0.0.1" });
const handler = app.getRequestHandler();
const server = createServer((req, res) => handler(req, res));
await app.prepare();
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
let cookie = "";
const id = randomUUID();
async function get(path) {
  const response = await fetch(origin + path, { redirect: "manual", headers: { cookie } });
  assert.equal(response.status, 200, path + " HTTP " + response.status);
  return response.text();
}
async function submit(path, values) {
  const html = await get(path);
  const form = html.match(/<form[^>]*>[\s\S]*?<\/form>/g)?.find(tag => tag.includes('name="email"') || tag.includes('name="toolKey"'));
  assert.ok(form, "Missing form at " + path);
  const data = new FormData();
  for (const [tag] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = tag.match(/name="([^"]*)"/)?.[1];
    if (!name) continue;
    const value = tag.match(/value="([^"]*)"/)?.[1] ?? "";
    data.set(name, value.replaceAll("&quot;", '"').replaceAll("&amp;", "&").replaceAll("&#x27;", "'"));
  }
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  const response = await fetch(origin + path, {
    method: "POST", body: data, redirect: "manual", headers: { origin, cookie },
  });
  if (response.headers.has("set-cookie")) cookie = response.headers.get("set-cookie").split(";")[0];
  await response.text();
  return response.headers.get("location");
}
try {
  const paths = [...(await get("/sitemap.xml")).matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  assert.equal(paths.filter(p => p.startsWith("/tools/")).length, 49);
  const problems = [];
  for (const path of paths) {
    const html = await get(path);
    const page = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
    if ((page.match(/<h1\b/g) ?? []).length !== 1) problems.push("heading " + path);
    for (const name of ["canonical", "og:url"]) {
      const value = page.match(new RegExp('(?:rel|property)="' + name + '" (?:href|content)="([^"]+)"'))?.[1];
      if (!value || new URL(value).pathname !== path) problems.push(name + " " + path);
    }
    if (!html.includes("application/ld+json")) problems.push("schema " + path);
    if (path.startsWith("/tools/") && !page.includes('href="/blog/')) problems.push("guide " + path);
    if (path.startsWith("/blog/") && (page.includes("Chris Content") || !page.includes('property="og:image"'))) problems.push("author or cover " + path);
    if (path === "/legal/refunds") assert.ok(page.includes("168 hours"));
    const guide = DEAL_GUIDES.find(g => path === "/blog/" + g.slug);
    if (guide || path === "/shopify") {
      assert.ok(page.includes('href="' + APP_STORE_URL + '"'), "App Store link on " + path);
      if (guide) {
        assert.ok(page.includes('href="/shopify'), "Missing Shopify guide link on " + path);
        assert.ok(html.includes("FAQPage") && html.includes("BlogPosting"));
      } else {
        for (const item of DEAL_GUIDES) assert.ok(page.includes('href="/blog/' + item.slug + '"'));
      }
    } else if (path.startsWith("/blog/") && !page.includes('href="/tools/')) problems.push("demo " + path);
    if (path === "/contact") assert.ok(!page.includes("9876543210"));
    if (path === "/tools/countdown") {
      assert.ok(page.includes('for="field-heading"') && page.includes('id="field-heading"'));
      assert.ok(page.includes("Flash Sale") && !page.includes("TenderLeaf"));
    }
    if (path === "/pricing") assert.ok(page.includes("plan=pro&amp;billing=monthly") && !page.includes("Team members"));
  }
  assert.deepEqual(problems, []);
  console.log("Checked", paths.length, "sitemap pages");
  const blogPages = paths.filter(path => path.startsWith("/blog/"));
  const articleLinks = html => [...html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "")
    .matchAll(/href="(\/blog\/[^"]+)"/g)].map(m => m[1]);
  for (const path of ["/blog", "/blog?page=2"]) {
    const links = articleLinks(await get(path));
    assert.equal(links.length, blogPages.length);
    assert.deepEqual(new Set(links), new Set(blogPages));
  }
  const deals = articleLinks(await get("/blog?q=crazy+deals"));
  for (const guide of DEAL_GUIDES) assert.ok(deals.includes("/blog/" + guide.slug));
  const matches = articleLinks(await get("/blog?q=Shopify+variants"));
  assert.ok(matches.includes("/blog/shopify-quantity-discounts-across-variants"));
  assert.ok(matches.length < blogPages.length);
  const empty = await get("/blog?q=" + id);
  assert.deepEqual(articleLinks(empty), []);
  assert.ok(empty.includes("No matching articles") && empty.includes("Show all articles"));
  console.log("All", blogPages.length, "articles listed on /blog, search and reset available");
  assert.ok((await get("/forgot")).includes("Contact support"));
  assert.ok(!(await get("/signup")).includes("8 no-code widgets"));
  const user = { name: "Test Customer", email: id + "@example.invalid", password: randomUUID(), workspaceName: "" };
  const catalog = await submit("/signup?tool=countdown", user);
  assert.equal(catalog, "/app/catalog/countdown?demo=1");
  const builder = await submit(catalog, { name: "Countdown " + id, demoConfig: JSON.stringify({ heading: "Opening " + id }) });
  assert.ok(builder?.startsWith("/app/widgets/"));
  const widget = await db.widget.findUniqueOrThrow({ where: { id: builder.split("/").at(-1) } });
  assert.equal(widget.draftConfig.heading, "Opening " + id);
  await get(builder);
  cookie = "";
  assert.equal(await submit("/login?plan=pro&billing=annual", { email: user.email, password: user.password }), "/app/subscription?plan=pro&billing=annual#selected-plan");
  assert.ok((await get("/app/subscription?plan=pro&billing=annual")).includes("Request Pro yearly"));
  console.log("Signup, saved demo, builder, login and annual selection passed");
  const formTool = await db.tool.findUniqueOrThrow({ where: { key: "form" } });
  const key = randomUUID();
  await db.widget.update({ where: { id: widget.id }, data: { toolId: formTool.id, embedKey: key, lifecycleState: "published_active", publishedAt: new Date(), publishedConfig: { captureAsLead: true } } });
  async function event(path, data) {
    const response = await fetch(origin + path, {method: "POST", headers: {origin, "Content-Type": "application/json"}, body: JSON.stringify(data)});
    assert.ok(response.ok, path);
    await response.text();
  }
  await event("/api/view", { key, v: id, p: "/test" });
  await event("/api/view", { key, v: id, p: "/test", event: "click" });
  for (let i = 0; i < 2; i++) await event("/api/embed/form/" + key, { email: user.email });
  const counts = await db.viewDailyAggregate.findFirstOrThrow({ where: { widgetId: widget.id } });
  assert.equal(counts.clickCount, 1);
  assert.equal(counts.viewCount, 1);
  assert.equal(await db.lead.count({ where: { widgetId: widget.id } }), 1);
  assert.ok((await get("/app/analytics")).includes("100.0%"));
  console.log("Clicks, counted views, deduplicated form leads and analytics passed");
} finally {
  await db.$disconnect();
  server.closeAllConnections();
  server.close();
  await app.close();
}
