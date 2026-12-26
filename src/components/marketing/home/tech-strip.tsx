import {
  siAndroid,
  siFlutter,
  siGoogle,
  siMeta,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siReact,
  siShopify,
  siTypescript,
  siWoocommerce,
  siWordpress,
} from "simple-icons";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Tech = {
  /** Visible label. */
  label: string;
  /** Brand behind the logo, announced when it differs from the label (e.g. Google → "SEO"). */
  brand: string;
  /** SVG path from simple-icons (CC0); null renders a text-only chip. */
  path: string | null;
};

// The owner's confirmed list. OpenAI / ChatGPT is not in simple-icons (removed
// at the brand's request), so "AEO" is a text chip.
const TECH: Tech[] = [
  { label: "Shopify", brand: "Shopify", path: siShopify.path },
  { label: "WooCommerce", brand: "WooCommerce", path: siWoocommerce.path },
  { label: "WordPress", brand: "WordPress", path: siWordpress.path },
  { label: "Next.js", brand: "Next.js", path: siNextdotjs.path },
  { label: "React", brand: "React", path: siReact.path },
  { label: "Node.js", brand: "Node.js", path: siNodedotjs.path },
  { label: "TypeScript", brand: "TypeScript", path: siTypescript.path },
  { label: "PostgreSQL", brand: "PostgreSQL", path: siPostgresql.path },
  { label: "Android", brand: "Android", path: siAndroid.path },
  { label: "Flutter", brand: "Flutter", path: siFlutter.path },
  { label: "SEO", brand: "Google", path: siGoogle.path },
  { label: "AEO", brand: "OpenAI / ChatGPT", path: null },
  { label: "Meta Ads", brand: "Meta", path: siMeta.path },
];

/**
 * "Tech we work with": monochrome brand logos as chips on a night surface.
 * A logo is announced (role="img") only when its brand differs from the visible
 * label; otherwise it is decorative so screen readers don't hear the name twice.
 */
export function TechStrip({ className }: { className?: string }) {
  return (
    <section aria-labelledby="tech-strip-heading" className={cn("surface-night border-t border-white/10", className)}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="tech-strip-heading" className="eyebrow">
            Tech we work with
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            The platforms, frameworks and channels behind the stores, apps and campaigns we build.
          </p>
        </div>
        <ul className="mt-10 flex flex-wrap gap-2.5 sm:gap-3">
          {TECH.map((tech) => {
            const announce = tech.brand !== tech.label;
            return (
              <li
                key={tech.label}
                className="inline-flex min-h-12 items-center gap-3 rounded-full border border-white/12 bg-white/[0.03] px-4 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:text-white sm:min-h-14 sm:px-5 sm:text-base"
              >
                {tech.path ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 fill-current opacity-80 sm:h-6 sm:w-6"
                    {...(announce ? { role: "img", "aria-label": tech.brand } : { "aria-hidden": true })}
                  >
                    <path d={tech.path} />
                  </svg>
                ) : (
                  <Sparkles aria-hidden className="h-5 w-5 shrink-0 opacity-80 sm:h-6 sm:w-6" />
                )}
                <span>{tech.label}</span>
                {!tech.path && <span className="sr-only"> ({tech.brand})</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
