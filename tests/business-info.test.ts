import test from "node:test";
import assert from "node:assert/strict";
import { businessInfo } from "../src/lib/business-info";
import { brandingHtml } from "../src/lib/tools/render/helpers";

function withEnv(env: Record<string, string | undefined>, fn: () => void) {
  const saved = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k];
  try { fn(); } finally {
    for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
}

test("Indian phone numbers are shown grouped; tel: links keep E.164", () => {
  withEnv({ CONTACT_PHONE: "+91 72288 19817", CONTACT_WHATSAPP: "+917228819817" }, () => {
    const info = businessInfo();
    assert.equal(info.phone, "+917228819817");
    assert.equal(info.phoneDisplay, "+91 72288 19817");
    assert.equal(info.whatsapp, "917228819817");
  });
});

test("only a well-formed GSTIN is shown publicly", () => {
  withEnv({ PUBLIC_BUSINESS_GSTIN: " 24caxpr0569l1zu " }, () => assert.equal(businessInfo().gstin, "24CAXPR0569L1ZU"));
  withEnv({ PUBLIC_BUSINESS_GSTIN: "not-a-gstin" }, () => assert.equal(businessInfo().gstin, ""));
  withEnv({ PUBLIC_BUSINESS_GSTIN: undefined }, () => assert.equal(businessInfo().gstin, ""));
});

test("the free-plan badge is nofollow and points at the tool page with UTM tags", () => {
  const html = brandingHtml(true, "https://jsyxi.com/", "whatsapp");
  assert.match(html, /rel="nofollow noopener"/);
  assert.match(html, /href="https:\/\/jsyxi\.com\/tools\/whatsapp\?utm_source=badge&amp;utm_medium=widget&amp;utm_campaign=whatsapp"/);
  assert.equal(brandingHtml(false, "https://jsyxi.com", "whatsapp"), "");
});

test("the PIN code joins the address block but not the prose location", () => {
  withEnv({ PUBLIC_BUSINESS_LOCATION: "Rajkot, Gujarat, India", PUBLIC_BUSINESS_POSTCODE: "360003" }, () => {
    const info = businessInfo();
    assert.equal(info.location, "Rajkot, Gujarat, India");
    assert.equal(info.address, "Rajkot, Gujarat 360003, India");
  });
  withEnv({ PUBLIC_BUSINESS_LOCATION: "Rajkot, Gujarat, India", PUBLIC_BUSINESS_POSTCODE: "36" }, () => assert.equal(businessInfo().address, "Rajkot, Gujarat, India"));
});

test("schema.org address takes the PIN directly and never duplicates it", async () => {
  const { organizationNode } = await import("../src/lib/seo");
  for (const loc of ["Rajkot, Gujarat, India", "Rajkot, Gujarat 360003, India"]) {
    withEnv({ PUBLIC_BUSINESS_LOCATION: loc, PUBLIC_BUSINESS_POSTCODE: "360003" }, () => {
      const address = organizationNode().address as Record<string, string>;
      assert.equal(address.postalCode, "360003");
      assert.equal(address.addressRegion, "Gujarat");
      assert.equal(address.addressLocality, "Rajkot");
      assert.equal(address.addressCountry, "IN");
      assert.equal(businessInfo().address, "Rajkot, Gujarat 360003, India");
    });
  }
  withEnv({ PUBLIC_BUSINESS_LOCATION: "Rajkot, India", PUBLIC_BUSINESS_POSTCODE: "360003" }, () => {
    const address = organizationNode().address as Record<string, string>;
    assert.equal(address.addressLocality, "Rajkot");
    assert.equal(address.postalCode, "360003");
  });
});
