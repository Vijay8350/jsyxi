export type IntentParams = Record<string, string | string[] | undefined>;

function slug(value: unknown) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,99}$/i.test(value) ? value : "";
}

// Only carry public product choices through authentication. Never accept a redirect URL.
export function onboarding(params: IntentParams) {
  const tool = slug(params.tool);
  const plan = tool ? "" : slug(params.plan);
  const billing = params.billing === "annual" ? "annual" : "monthly";
  const query = tool ? "?tool=" + tool : plan ? "?plan=" + plan + "&billing=" + billing : "";
  const destination = tool ? "/app/catalog/" + tool + "?demo=1"
    : plan ? "/app/subscription" + query + "#selected-plan" : "/app";
  return { tool, plan, billing, query, destination };
}

export function formDestination(form: FormData) {
  const query = new URLSearchParams(String(form.get("intent") ?? ""));
  return onboarding(Object.fromEntries(query)).destination;
}
