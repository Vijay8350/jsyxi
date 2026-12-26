import { Pause, Play } from "lucide-react";

/** Agency services and products, shown in the scrolling keyword band. */
export const AGENCY_KEYWORDS = [
  "Shopify development",
  "Theme customisation",
  "Shopify apps",
  "WooCommerce",
  "Custom software",
  "CRM",
  "ERP & inventory",
  "Mobile apps",
  "Cloud & DevOps",
  "SEO",
  "Website widgets",
] as const;

/**
 * Full-width mint band with an infinite keyword marquee (.marquee / .marquee-track
 * in globals.css). The list is rendered twice for a seamless loop; the copy is
 * hidden from assistive tech. A CSS-only checkbox pauses it (WCAG 2.2.2), it also
 * pauses on hover, and reduced-motion users get a static row.
 */
export function MarqueeBand({
  items = AGENCY_KEYWORDS,
  label = "What we work on",
  id = "keyword-marquee-pause",
}: {
  items?: readonly string[];
  label?: string;
  /** Unique per page: the pause checkbox id. */
  id?: string;
}) {
  return (
    <div className="group relative border-y border-night-950/10 bg-brand-300 text-night-950">
      <input id={id} type="checkbox" className="peer sr-only" />
      <div className="marquee py-5 sm:py-6">
        {/* `!`: the track's animation is set by an unlayered rule in globals.css. */}
        <div className="marquee-track hover:[animation-play-state:paused]! group-has-[input:checked]:[animation-play-state:paused]!">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-label={copy === 0 ? label : undefined}
              aria-hidden={copy === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {items.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-6 pr-6 text-lg font-extrabold uppercase tracking-[-0.01em] sm:gap-8 sm:pr-8 sm:text-2xl lg:text-[1.7rem]"
                >
                  <span className="whitespace-nowrap">{item}</span>
                  <span aria-hidden className="text-sm sm:text-lg">
                    ✦
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <label
        htmlFor={id}
        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-night-950 text-brand-300 shadow-[0_0_0_6px_var(--color-brand-300)] transition-colors hover:bg-night-800 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-night-950 motion-reduce:hidden sm:right-5"
      >
        <span className="sr-only">Pause the scrolling keywords</span>
        <Pause aria-hidden className="h-4 w-4 group-has-[input:checked]:hidden" />
        <Play aria-hidden className="hidden h-4 w-4 group-has-[input:checked]:block" />
      </label>
    </div>
  );
}
