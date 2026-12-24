import test from "node:test";
import assert from "node:assert/strict";
import { onboarding, formDestination } from "../src/lib/onboarding";
import { parseDemo } from "../src/lib/demo";
import { TOOLS } from "../src/lib/tools/registry";
import { defaultsFromSchema } from "../src/lib/tools/types";
import { signupSchema } from "../src/lib/validation";
import { deliverEmail } from "../src/lib/deliver-email";
import { pageMetadata } from "../src/lib/page-metadata";

test("carry demo or plan into the right workspace screen", () => {
  const form = new FormData();
  for (const [query, destination] of [
    ["?tool=countdown", "/app/catalog/countdown?demo=1"],
    ["?plan=pro&billing=annual", "/app/subscription?plan=pro&billing=annual#selected-plan"],
    ["?plan=agency", "/app/subscription?plan=agency&billing=monthly#selected-plan"],
    ["?tool=../app&next=anything", "/app"],
  ]) {
    form.set("intent", query);
    assert.equal(formDestination(form), destination);
  }
  assert.equal(onboarding({ plan: ["pro", "free"] }).destination, "/app");
  assert.ok(signupSchema.safeParse({ name: "Test", email: "test@example.com", password: "example-only", workspaceName: "" }).success);
});

test("round-trip every public tool and preset through the saved demo parser", () => {
  for (const tool of TOOLS) {
    const defaults = defaultsFromSchema(tool.schema);
    for (const template of tool.templates) {
      const config = { ...defaults, ...template.preset };
      const saved = parseDemo(tool.schema, JSON.stringify(config));
      assert.deepEqual(saved, config, tool.key + " / " + template.name);
    }
  }
});

test("keep edits and reject malformed demo values", () => {
  const schema = TOOLS.find(t => t.key === "countdown")!.schema;
  const saved = parseDemo(schema, JSON.stringify({ heading: "Grand opening", extra: 1 }));
  assert.equal(saved?.heading, "Grand opening");
  assert.equal(saved?.extra, undefined);
  for (const raw of ["null", "[]", "invalid", '{"heading":[]}', "x".repeat(200001)]) {
    assert.equal(parseDemo(schema, raw), null);
  }
});

test("canonical and social URLs point to the individual page", () => {
  for (const path of ["/", "/contact", "/blog?page=2", ...TOOLS.map(t => "/tools/" + t.key)]) {
    const metadata = pageMetadata(path, "Title", "Description");
    assert.equal(metadata.alternates?.canonical, "https://jsyxi.com" + path);
    assert.equal(metadata.openGraph?.url, metadata.alternates?.canonical);
  }
});

test("email delivery only reports success on provider acceptance", async t => {
  const previous = process.env;
  process.env = { ...previous, MAIL_TRANSPORT: "log", RESEND_API_KEY: "example", MAIL_FROM: "test@example.com" };
  t.after(() => { process.env = previous; });
  const input = { to: "recipient@example.com", subject: "Example", body: "Example text", idempotencyKey: "example-key" };
  let status = 200;
  const mock = t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(new Headers(init.headers).get("Idempotency-Key"), input.idempotencyKey);
    assert.equal(JSON.parse(String(init.body)).text, input.body);
    return Response.json({ id: "mail-id" }, { status });
  });
  assert.equal(await deliverEmail(input), false);
  assert.equal(mock.mock.callCount(), 0);
  process.env.MAIL_TRANSPORT = "resend";
  assert.equal(await deliverEmail(input), true);
  status = 503;
  await assert.rejects(deliverEmail(input), /503/);
});
