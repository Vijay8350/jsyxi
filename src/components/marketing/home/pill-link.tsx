import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PillTone = "mint" | "ink" | "outline-light" | "outline-dark";

// The global :focus-visible rule in globals.css is unlayered, so it outranks
// Tailwind utilities. The `!` variants keep the pill shape on focus and give
// dark surfaces a high-contrast mint ring.
const TONES: Record<PillTone, string> = {
  // Filled mint pill for night surfaces.
  mint: "bg-brand-300 text-night-950 hover:bg-brand-200 focus-visible:outline-brand-300!",
  // Filled ink pill for cream, white and mint surfaces.
  ink: "bg-night-950 text-white hover:bg-night-800",
  "outline-light":
    "border border-white/25 text-white hover:border-white/60 hover:bg-white/[0.06] focus-visible:outline-brand-300!",
  "outline-dark": "border border-ink/25 text-ink hover:border-ink/60 hover:bg-ink/[0.04]",
};

const CHIPS: Partial<Record<PillTone, string>> = {
  mint: "bg-night-950 text-brand-300",
  ink: "bg-brand-300 text-night-950",
};

/**
 * Editorial pill CTA. Filled tones carry a round arrow chip on the right;
 * outline tones are plain. Full width on phones, natural width from `sm`.
 */
export function PillLink({
  href,
  tone = "mint",
  external = false,
  className,
  children,
}: {
  href: string;
  tone?: PillTone;
  /** Off-site link: opens in a new tab and says so to screen readers. */
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const chip = CHIPS[tone];
  const classes = cn(
    "group inline-flex min-h-14 w-full items-center gap-4 rounded-full text-base font-semibold transition-colors duration-200 focus-visible:rounded-full! sm:w-auto",
    chip ? "justify-between pl-6 pr-2" : "justify-center px-7",
    TONES[tone],
    className,
  );
  const content = (
    <>
      <span className="inline-flex items-center gap-2.5">{children}</span>
      {chip && (
        <span
          aria-hidden
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
            chip,
          )}
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      )}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener" className={classes}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
