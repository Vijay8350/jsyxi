import test from "node:test";
import assert from "node:assert/strict";
import { invoiceParties } from "../src/lib/billing-parties";
import { relatedArticles, byline } from "../src/lib/article-discovery";
import { toolGuides } from "../src/lib/tool-guides";
import { BLOG_LIBRARY } from "../prisma/blog-library";
import { foundationContent } from "../prisma/foundation-content";

test("invoice seller never inherits buyer registration or current workspace name", () => {
  const snapshot = { buyerName: "Original buyer", gstin: "buyer-id", sellerName: "Registered seller", sellerAddress: "City", sellerEmail: null, sellerGstin: "seller-id" };
  const parties = invoiceParties(snapshot, "Renamed workspace");
  assert.equal(parties.seller.gstin, "seller-id");
  assert.equal(parties.buyer.gstin, "buyer-id");
  assert.equal(parties.buyer.name, "Original buyer");
  const legacy = invoiceParties({ ...snapshot, sellerGstin: null, sellerName: null }, "Buyer");
  assert.equal(legacy.seller.gstin, null);
  assert.equal(invoiceParties({ ...snapshot, gstin: null }, "Buyer").buyer.gstin, null);
});

test("published guides have working targets and no seed byline", () => {
  assert.equal(byline("Chris Content"), null);
  assert.equal(byline("Real author"), "Real author");
  const slugs = new Set(BLOG_LIBRARY.map(p => p.slug));
  for (const guide of Object.values(toolGuides)) assert.ok(slugs.has(guide.guide), guide.guide);
  for (const item of foundationContent) assert.ok(item.body.split(/\s+/).length > 100);
  const matches = relatedArticles("whatsapp-widget-playbook-online-stores", BLOG_LIBRARY);
  assert.ok(matches.some(p => p.slug === "whatsapp-business-api-vs-click-to-chat"));
  assert.ok(!matches.some(p => p.slug === "whatsapp-widget-playbook-online-stores"));
});
