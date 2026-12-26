import type { PillTone } from "@/components/marketing/home/pill-link";

export type StackVariant = {
  card: string;
  label: string;
  body: string;
  pill: string;
  link: string;
  sub: string;
  cta: PillTone;
};

// Stacked cards (services, portfolio) cycle cream → night → mint. Every text
// colour passes WCAG AA on its card. Tailwind utilities only: the global
// .eyebrow / .pill-muted / .serif-accent rules are re-coloured by a surrounding
// .surface-night section, which would be wrong on the cream and mint cards.
// The `!` outline colours beat the unlayered global :focus-visible rule.
export const STACK_VARIANTS: StackVariant[] = [
  {
    card: "bg-cream text-ink ring-1 ring-inset ring-ink/10",
    label: "text-brand-700",
    body: "text-slate-700",
    pill: "border-ink/20 text-ink",
    link: "text-ink decoration-brand-600 hover:decoration-ink",
    sub: "text-slate-700 hover:text-ink",
    cta: "ink",
  },
  {
    card: "bg-night-800 text-white ring-1 ring-inset ring-white/10",
    label: "text-brand-300",
    body: "text-white/75",
    pill: "border-white/25 text-white/90",
    link: "text-white decoration-brand-300 hover:decoration-white focus-visible:outline-brand-300!",
    sub: "text-white/75 hover:text-white focus-visible:outline-brand-300!",
    cta: "mint",
  },
  {
    card: "bg-brand-300 text-night-950",
    label: "text-night-950/75",
    body: "text-night-950/80",
    pill: "border-night-950/30 text-night-950",
    link: "text-night-950 decoration-night-950/40 hover:decoration-night-950 focus-visible:outline-night-950!",
    sub: "text-night-950/80 hover:text-night-950 focus-visible:outline-night-950!",
    cta: "ink",
  },
];

export function stackVariant(index: number): StackVariant {
  return STACK_VARIANTS[index % STACK_VARIANTS.length];
}

export const padNumber = (n: number) => String(n).padStart(2, "0");

/**
 * A stacked-card list item. `.stack-card` (globals.css) is sticky from 768px
 * wide; on short viewports (e.g. 1366×768 laptops, ~650px tall inside the
 * browser) a stuck card's links would sit below the fold until the next card
 * covers them, so the cards scroll normally there. `!` because `.stack-card`
 * is an unlayered rule.
 */
export const STACK_ITEM = "stack-card [@media(max-height:719px)]:relative! [@media(max-height:719px)]:top-auto!";
