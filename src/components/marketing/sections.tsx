import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/marketing/reveal";
import { renderMarkdown } from "@/lib/markdown";
import { CONSULTATION_CTA, START_FREE_CTA } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

type Cta = { href: string; label: string };

const START_FREE: Cta = START_FREE_CTA;
const BOOK_CALL: Cta = CONSULTATION_CTA;

/**
 * Focus rings on night surfaces. The global :focus-visible rule in globals.css is
 * unlayered, so only `!important` utilities can recolour it: mint reads on
 * night-950, and pill-shaped controls keep their shape instead of the global 6px.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";

/** `.eyebrow` with a matching trailing rule, for centred layouts. */
const CENTRED_EYEBROW = "eyebrow justify-center after:h-px after:w-8 after:bg-current after:opacity-70";

/** Sets the first occurrence of `accent` inside a string title in the serif accent face. */
function withAccent(title: React.ReactNode, accent?: string): React.ReactNode {
  if (!accent || typeof title !== "string") return title;
  const at = title.indexOf(accent);
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <span className="serif-accent">{accent}</span>
      {title.slice(at + accent.length)}
    </>
  );
}

/**
 * Decorative brand visual for public-page heroes and feature bands.
 * It deliberately stays out of the accessibility tree: the surrounding copy
 * carries the meaning while this layer adds depth and a consistent tech feel.
 */
export function TechBackdrop({
  dark = false,
  className = "",
  preload = false,
}: {
  dark?: boolean;
  className?: string;
  /** Set when the backdrop sits in an above-the-fold hero, where it is often the LCP element. */
  preload?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={`tech-backdrop ${dark ? "tech-backdrop--dark" : ""} ${className}`}
    >
      <Image
        src="/tech-growth-visual.png"
        alt=""
        fill
        preload={preload}
        quality={50}
        sizes="(max-width: 640px) 70vw, 40vw"
        className="object-cover object-center"
      />
      <span className="tech-backdrop-node tech-backdrop-node--one" />
      <span className="tech-backdrop-node tech-backdrop-node--two" />
      <span className="tech-backdrop-node tech-backdrop-node--three" />
    </div>
  );
}

const HERO_POINTS = ["Launch in minutes", "No developer required", "Built for fast storefronts"] as const;

/**
 * Canonical night marketing hero: eyebrow, display headline with a serif accent,
 * mint dual CTA and the tech backdrop as a faint decoration.
 *
 * Everything renders on night-950 with white text. Extra `children` inherit that
 * white text; use the `mint` / `outlineLight` button variants there. The Input and
 * Select primitives carry their own light background and stay legible as they are.
 */
export function PageHero({
  badge,
  kicker,
  title,
  highlight,
  accent,
  description,
  primary = START_FREE,
  secondary = BOOK_CALL,
  note,
  points = HERO_POINTS,
  children,
}: {
  /** Small spaced label above the title, rendered as `.eyebrow` (alias of `kicker`). */
  badge?: React.ReactNode;
  /** Small spaced label above the title; wins over `badge` when both are set. */
  kicker?: React.ReactNode;
  title: React.ReactNode;
  /** Words appended after the title, set in the serif accent. */
  highlight?: React.ReactNode;
  /** A substring of a string `title` to set in the serif accent. Ignored when not found. */
  accent?: string;
  description?: React.ReactNode;
  /** Filled mint button. Pass `null` to hide it. */
  primary?: Cta | null;
  /** Outlined mint button. Pass `null` to hide it. */
  secondary?: Cta | null;
  note?: React.ReactNode;
  /** Short points under a rule at the foot of the hero. Pass `null` (or `[]`) to hide them. */
  points?: readonly string[] | null;
  /** Extra content under the buttons, e.g. a search box or links. */
  children?: React.ReactNode;
}) {
  const label = kicker ?? badge;
  return (
    <section className={cn("surface-night relative isolate overflow-hidden border-b border-white/10", NIGHT_FOCUS)}>
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,#000_30%,transparent_75%)]"
      />
      <div aria-hidden className="absolute -left-32 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-400/15 blur-3xl" />
      <div aria-hidden className="absolute -right-28 top-1/3 -z-10 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-60">
        <TechBackdrop dark preload />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24">
        {label && (
          <Reveal>
            <p className={CENTRED_EYEBROW}>{label}</p>
          </Reveal>
        )}
        <Reveal delay={80}>
          <h1 className="display-lg mx-auto mt-6 max-w-5xl">
            {withAccent(title, accent)}
            {highlight && (
              <>
                {" "}
                <span className="serif-accent">{highlight}</span>
              </>
            )}
          </h1>
        </Reveal>
        {description && (
          <Reveal delay={150}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl">{description}</p>
          </Reveal>
        )}
        {(primary || secondary || note || children) && (
          <Reveal delay={220}>
            {(primary || secondary) && (
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {primary && (
                  <ButtonLink href={primary.href} variant="mint" size="lg" className="w-full rounded-full px-7 sm:w-auto">
                    {primary.label}{" "}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </ButtonLink>
                )}
                {secondary && (
                  <ButtonLink
                    href={secondary.href}
                    variant="outlineLight"
                    size="lg"
                    className="w-full rounded-full px-7 sm:w-auto"
                  >
                    {secondary.label}
                  </ButtonLink>
                )}
              </div>
            )}
            {note && <p className="mt-4 text-xs text-white/70">{note}</p>}
            {children && <div className="mt-8">{children}</div>}
          </Reveal>
        )}
        {points && points.length > 0 && (
          <>
            <div aria-hidden className="mx-auto mt-14 h-px max-w-4xl bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <ul className="mx-auto mt-5 flex max-w-3xl flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-medium text-white/70">
              {points.map((point, i) => (
                <li key={point} className="flex items-center gap-7">
                  {i > 0 && <span aria-hidden className="hidden h-1 w-1 rounded-full bg-brand-300 sm:block" />}
                  {point}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

const DUAL_CTA_TITLE = "Start free in under a minute";

/** Dual-CTA closing band used at the foot of every marketing page (a night panel on the page canvas). */
export function DualCta({
  eyebrow = "Ready when you are",
  title = DUAL_CTA_TITLE,
  accent,
  description = "Build your first widget free — or book a free consultation for a Shopify, ecommerce or software project.",
  primary = START_FREE,
  secondary = BOOK_CALL,
}: {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** A substring of a string `title` to set in the serif accent. Ignored when not found. */
  accent?: string;
  description?: React.ReactNode;
  primary?: Cta;
  /** Outlined button. Pass `null` to hide it. */
  secondary?: Cta | null;
}) {
  // The default title gets a default accent; a custom title is accented only when asked.
  const accentText = accent ?? (title === DUAL_CTA_TITLE ? "under a minute" : undefined);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <Reveal>
        <div
          className={cn(
            "surface-night relative isolate overflow-hidden rounded-[1.75rem] border border-white/10 px-5 py-14 text-center shadow-2xl shadow-night-950/20 sm:rounded-[2rem] sm:px-12 sm:py-20",
            NIGHT_FOCUS,
          )}
        >
          <TechBackdrop dark className="-z-10" />
          <div aria-hidden className="absolute -top-32 left-1/2 -z-10 h-72 w-[40rem] max-w-none -translate-x-1/2 rounded-full bg-brand-400/15 blur-3xl" />
          <div aria-hidden className="absolute -right-12 -top-12 -z-10 h-56 w-56 rounded-full border border-white/10" />
          <div aria-hidden className="absolute -right-3 -top-3 -z-10 h-36 w-36 rounded-full border border-white/10" />
          {eyebrow && <p className={CENTRED_EYEBROW}>{eyebrow}</p>}
          <h2 className="display-md mx-auto mt-6 max-w-3xl">{withAccent(title, accentText)}</h2>
          {description && (
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{description}</p>
          )}
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={primary.href} variant="mint" size="lg" className="w-full rounded-full px-7 sm:w-auto">
              {primary.label}{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </ButtonLink>
            {secondary && (
              <ButtonLink
                href={secondary.href}
                variant="outlineLight"
                size="lg"
                className="w-full rounded-full px-7 sm:w-auto"
              >
                {secondary.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** Simple centred section heading. */
export function SectionHeading({
  title,
  description,
  eyebrow,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  return (
    <Reveal className="text-center">
      {eyebrow && <p className="section-kicker justify-center">{eyebrow}</p>}
      <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h2>
      {description && <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">{description}</p>}
    </Reveal>
  );
}

/** Renders a plain-text body (paragraphs split on blank lines) as readable prose. */
export function ArticleBody({ body }: { body: string }) {
  // Renders the article's Markdown (headings, bold/italic, links, images, lists)
  // as safe React elements. See src/lib/markdown.tsx.
  return renderMarkdown(body);
}

/** No-JS FAQ list built on native <details>. */
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="glass-panel mx-auto max-w-3xl divide-y divide-line overflow-hidden rounded-2xl">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-1 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-ink">
            {item.q}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-transform duration-300 group-open:rotate-45">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="max-w-2xl pb-5 text-sm leading-relaxed text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
