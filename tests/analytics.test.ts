import test from "node:test";
import assert from "node:assert/strict";
import { EVENT_PARAMS, trackEvent } from "../src/lib/analytics";

type FakeWindow = { dataLayer: unknown[]; localStorage: { getItem(key: string): string | null }; __jsyxiConsent?: number };

function withWindow(consent: string | null, fn: (w: FakeWindow) => void) {
  const g = globalThis as { window?: unknown };
  const saved = g.window;
  const w: FakeWindow = { dataLayer: [], localStorage: { getItem: () => consent } };
  g.window = w;
  try { fn(w); } finally { g.window = saved; }
}

const events = (w: FakeWindow) =>
  w.dataLayer.filter((e): e is Record<string, unknown> => !!e && typeof e === "object" && "event" in e);

test("trackEvent queues the consent default once, before the first event", () => {
  withWindow("granted", (w) => {
    trackEvent("click_phone", { link_area: "footer" });
    trackEvent("click_whatsapp", { link_area: "float" });
    const first = w.dataLayer[0] as ArrayLike<unknown>;
    assert.equal(first[0], "consent");
    assert.equal(first[1], "default");
    assert.equal((first[2] as Record<string, string>).analytics_storage, "granted");
    const defaults = w.dataLayer.filter((e) => (e as ArrayLike<unknown>)[0] === "consent").length;
    assert.equal(defaults, 1);
  });
});

test("each push clears params from earlier events (GTM keeps keys between pushes)", () => {
  withWindow(null, (w) => {
    trackEvent("click_phone", { link_area: "footer" });
    trackEvent("sign_up", { method: "email" });
    const [, signUp] = events(w);
    assert.equal(signUp.event, "sign_up");
    assert.equal(signUp.method, "email");
    for (const key of EVENT_PARAMS) {
      if (key === "method") continue;
      assert.ok(key in signUp, `${key} is reset`);
      assert.equal(signUp[key], undefined);
    }
  });
});

test("params cannot override the event name", () => {
  withWindow(null, (w) => {
    trackEvent("generate_lead", { lead_type: "contact" });
    assert.equal(events(w)[0].event, "generate_lead");
  });
});
