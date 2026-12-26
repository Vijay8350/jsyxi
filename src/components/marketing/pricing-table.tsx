"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { annualPrice } from "@/lib/money";
import { formatWidgetLimit, PAID_PAUSE_MULTIPLIER, UNLIMITED_WIDGETS } from "@/lib/plan-limits";
import { cn } from "@/lib/utils";

export type PricingPlan = {
  id: string;
  name: string;
  slug: string;
  isFree: boolean;
  priceAmount: number | null;
  annualDiscount: number;
  maxWidgets: number;
  maxMonthlyViews: number;
  brandingRemovable: boolean;
  prioritySupport: boolean;
  freeInstallation: boolean;
};

function inr(minor: number): string {
  return `₹${(minor / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function limitLabel(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toLocaleString("en-IN")}M`;
  if (n >= 1000) return `${(n / 1000).toLocaleString("en-IN")}K`;
  return n.toLocaleString("en-IN");
}

/**
 * Plan cards for a cream section. The recommended plan is a night card with mint
 * accents; the rest are white cards. The global :focus-visible outline in
 * globals.css is unlayered, so only `!` utilities can recolour it on the night card.
 */
export function PricingTable({ plans }: { plans: PricingPlan[] }) {
  const [yearly, setYearly] = useState(false);
  const highlight = "pro";

  return (
    <div>
      {/* Billing toggle */}
      <div
        className="mx-auto flex w-fit flex-wrap items-center justify-center gap-x-1 gap-y-2 rounded-full border border-ink/10 bg-white px-3 py-1 shadow-[0_18px_40px_-30px_rgba(11,23,22,0.45)]"
        role="group"
        aria-label="Billing frequency"
      >
        <button
          type="button"
          onClick={() => setYearly(false)}
          aria-pressed={!yearly}
          aria-controls="pricing-plans"
          className={cn(
            "inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:rounded-full! motion-reduce:transition-none",
            yearly ? "text-slate-600 hover:text-ink" : "text-ink",
          )}
        >
          Monthly
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label="Yearly billing"
          aria-controls="pricing-plans"
          onClick={() => setYearly((v) => !v)}
          // 44px tap target around the 24px visual track.
          className="inline-flex min-h-11 min-w-14 items-center justify-center rounded-full focus-visible:rounded-full!"
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none",
              // Both track colours keep 3:1 against the white toggle bar.
              yearly ? "bg-brand-700" : "bg-slate-500",
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ease-out motion-reduce:transition-none",
                yearly ? "translate-x-5" : "translate-x-0.5",
              )}
            />
          </span>
        </button>
        <button
          type="button"
          onClick={() => setYearly(true)}
          aria-pressed={yearly}
          aria-controls="pricing-plans"
          className={cn(
            "inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:rounded-full! motion-reduce:transition-none",
            yearly ? "text-ink" : "text-slate-600 hover:text-ink",
          )}
        >
          Yearly
          <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
            See savings
          </span>
        </button>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {yearly
          ? "Yearly billing selected. Prices show monthly equivalents billed yearly."
          : "Monthly billing selected."}
      </p>

      {/* Plan cards */}
      <div id="pricing-plans" className="mt-12 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:gap-4">
        {plans.map((plan) => {
          const featured = plan.slug === highlight;
          const monthly = plan.priceAmount ?? 0;
          const annual = annualPrice(monthly, plan.annualDiscount);
          const monthlyDisplay = plan.isFree ? "₹0" : inr(monthly);
          const yearlyDisplay = plan.isFree ? "₹0" : inr(Math.round(annual / 12));
          // Secondary text: white/70 on night, slate-600 on white (both AA).
          const subtle = featured ? "text-white/70" : "text-slate-600";

          const rows: { label: string; value: React.ReactNode }[] = [
            { label: "Widgets", value: formatWidgetLimit(plan.maxWidgets) },
            { label: "Monthly views", value: limitLabel(plan.maxMonthlyViews) },
          ];
          const flags: { label: string; on: boolean }[] = [
            { label: "Remove jsyxi branding", on: plan.brandingRemovable },
            { label: "Priority support", on: plan.prioritySupport },
            { label: "Free installation", on: plan.freeInstallation },
          ];

          return (
            <article
              key={plan.id}
              aria-labelledby={`pricing-plan-${plan.slug}`}
              className={cn(
                "relative flex flex-col rounded-[1.75rem] border p-7 xl:p-6 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 focus-within:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none",
                featured
                  ? "border-brand-300/40 bg-night-950 text-white shadow-[0_40px_90px_-40px_rgba(5,14,13,0.75)] ring-1 ring-brand-300/30 [&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full! xl:-my-3 xl:py-10"
                  : "border-ink/10 bg-white text-ink hover:border-brand-700/30 hover:shadow-[0_30px_70px_-40px_rgba(11,23,22,0.4)]",
              )}
            >
              {featured && (
                <span className="absolute -top-3 left-7 rounded-full bg-brand-300 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-night-950">
                  Recommended
                </span>
              )}
              <h3
                id={`pricing-plan-${plan.slug}`}
                className={cn("text-lg font-bold tracking-tight", featured ? "text-brand-300" : "text-ink")}
              >
                {plan.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-1">
                <AnimatedValue
                  monthly={monthlyDisplay}
                  yearly={yearlyDisplay}
                  showYearly={yearly}
                  className={featured ? "text-white" : "text-ink"}
                />
                {!plan.isFree && <span className={cn("text-sm", subtle)}>/mo</span>}
              </div>
              {plan.isFree ? (
                <p className={cn("mt-1.5 h-4 text-xs", subtle)}>Free forever</p>
              ) : (
                <p className={cn("mt-1.5 grid min-h-4 text-xs", subtle)}>
                  <span
                    aria-hidden={yearly}
                    className={cn(
                      "[grid-area:1/1] transition-[opacity,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none",
                      yearly ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100",
                    )}
                  >
                    Billed monthly · incl. GST
                  </span>
                  <span
                    aria-hidden={!yearly}
                    className={cn(
                      "[grid-area:1/1] transition-[opacity,transform] duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none",
                      yearly ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
                    )}
                  >
                    {inr(annual)} yearly{plan.annualDiscount > 0 && ` · Save ${inr(plan.annualDiscount)}`}
                  </span>
                </p>
              )}

              <ButtonLink
                href={plan.isFree ? "/signup" : `/signup?plan=${encodeURIComponent(plan.slug)}&billing=${yearly ? "annual" : "monthly"}`}
                variant={featured ? "mint" : "secondary"}
                className={cn(
                  "mt-7 h-11 w-full rounded-full font-semibold motion-reduce:transform-none motion-reduce:transition-none",
                  !featured && "border-ink/20 hover:border-brand-700 hover:bg-cream hover:text-brand-800",
                )}
              >
                {plan.isFree ? "Get started free" : "Request " + plan.name}
              </ButtonLink>

              <dl
                className={cn(
                  "mt-7 space-y-3 border-t pt-6 text-sm",
                  featured ? "border-white/10" : "border-ink/10",
                )}
              >
                {rows.map((r) => (
                  <div key={r.label} className="flex items-center justify-between">
                    <dt className={subtle}>{r.label}</dt>
                    <dd className={cn("font-bold", featured ? "text-white" : "text-ink")}>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <ul
                className={cn(
                  "mt-5 space-y-2.5 border-t pt-5 text-sm",
                  featured ? "border-white/10" : "border-ink/10",
                )}
              >
                {flags.map((f) => (
                  <li
                    key={f.label}
                    aria-label={`${f.label}: ${f.on ? "included" : "not included"}`}
                    className={cn(
                      "flex items-center gap-2.5",
                      f.on ? (featured ? "text-white/90" : "text-slate-700") : featured ? "text-white/60" : "text-slate-500",
                    )}
                  >
                    {f.on ? (
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                          featured ? "bg-brand-300/15 text-brand-300" : "bg-brand-50 text-brand-700",
                        )}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="grid h-5 w-5 shrink-0 place-items-center">
                        <Minus className={cn("h-4 w-4", featured ? "text-white/40" : "text-slate-400")} aria-hidden="true" />
                      </span>
                    )}
                    {f.label}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className="mx-auto mt-10 max-w-3xl space-y-2 text-center text-sm text-slate-600">
        <p>
          Paid plans include unlimited widgets (fair use, up to {UNLIMITED_WIDGETS.toLocaleString("en-IN")} live). Past
          your monthly views they keep running with the jsyxi badge, and pause only at {PAID_PAUSE_MULTIPLIER}× your
          plan&apos;s views. Free widgets pause once their monthly views are used, until the next month.
        </p>
        <p>
          All prices are in INR and inclusive of 18% GST. After signup, confirm your request. Our team handles payment and
          activation.
        </p>
      </div>
    </div>
  );
}

function AnimatedValue({
  monthly,
  yearly,
  showYearly,
  className,
}: {
  monthly: string;
  yearly: string;
  showYearly: boolean;
  className?: string;
}) {
  if (monthly === yearly) {
    return <span className={cn("text-4xl font-extrabold tracking-[-0.04em]", className)}>{monthly}</span>;
  }

  return (
    <span className={cn("grid text-4xl font-extrabold tracking-[-0.04em]", className)}>
      <span
        aria-hidden={showYearly}
        className={cn(
          "[grid-area:1/1] transition-[opacity,transform] duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none",
          showYearly ? "-translate-y-1.5 opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        {monthly}
      </span>
      <span
        aria-hidden={!showYearly}
        className={cn(
          "[grid-area:1/1] transition-[opacity,transform] duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none",
          showYearly ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
        )}
      >
        {yearly}
      </span>
    </span>
  );
}
