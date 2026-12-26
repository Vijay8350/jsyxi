import Link from "next/link";
import { ArrowRight, Compass, type LucideIcon } from "lucide-react";
import { serviceIcon } from "@/lib/services/icons";
import { SERVICE_KEYWORDS } from "@/lib/service-keywords";
import { cn } from "@/lib/utils";
import { ArrowLabel } from "@/components/marketing/home/arrow-label";
import { PillLink } from "@/components/marketing/home/pill-link";
import { padNumber as pad, STACK_ITEM, stackVariant } from "@/components/marketing/home/stack-variants";

export type StackService = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  icon: string;
};

const PROPER_NOUNS = ["Shopify", "WooCommerce", "WordPress"];

/** "Custom software development" → "custom software development" mid-sentence; keeps "Shopify…", "ERP…", "SEO…". */
function midSentence(name: string) {
  const [first = ""] = name.split(" ");
  if (PROPER_NOUNS.includes(first) || first.length < 2 || first[1] !== first[1].toLowerCase()) return name;
  return name.charAt(0).toLowerCase() + name.slice(1);
}


/** Dark grid panel with a soft glow, faint concentric rings and a big icon tile. */
function VisualPanel({ icon: Icon, chip }: { icon: LucideIcon; chip: string }) {
  return (
    <div
      aria-hidden
      className="glow-panel relative grid min-h-[15rem] place-items-center rounded-[1.5rem] ring-1 ring-inset ring-white/10 sm:min-h-[19rem] md:min-h-full"
    >
      {[30, 23, 16, 10].map((size, ring) => (
        <span
          key={size}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]"
          style={{ width: `${size}rem`, height: `${size}rem`, opacity: 0.5 + ring * 0.17 }}
        />
      ))}
      <span className="relative grid h-24 w-24 place-items-center rounded-[1.75rem] bg-[linear-gradient(145deg,var(--color-brand-200),var(--color-brand-400))] text-night-950 shadow-[0_0_80px_-6px_rgba(94,234,212,0.55)] ring-1 ring-white/40 sm:h-28 sm:w-28 sm:rounded-[2rem]">
        <Icon className="h-11 w-11 sm:h-12 sm:w-12" strokeWidth={1.75} />
      </span>
      <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-night-950/70 px-3 py-1.5 font-mono text-xs font-semibold tracking-[0.18em] text-white/85 sm:left-5 sm:top-5">
        {chip}
      </span>
    </div>
  );
}

const CARD =
  "grid gap-3 rounded-[1.75rem] p-3 shadow-[0_-28px_60px_-44px_rgba(0,0,0,0.75)] sm:rounded-[2rem] sm:p-4 md:min-h-[28rem] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-4 lg:min-h-[30rem] lg:grid-cols-2";
const CONTENT = "flex flex-col justify-center px-3 pb-6 pt-5 sm:px-5 md:py-10 md:pl-5 md:pr-7 lg:pl-9 lg:pr-12";
const LABEL = "flex items-center gap-3 text-xs font-bold uppercase tracking-[0.26em]";
const TITLE = "mt-5 text-[clamp(1.9rem,3.4vw,3.1rem)] font-extrabold leading-[1.02] tracking-[-0.04em]";

/**
 * Full-width service cards that stack as the page scrolls (.stack-card is
 * sticky from 768px up, plain stacked cards below). Server component: the
 * stacking is pure CSS. Do not put overflow-hidden / cv-auto on an ancestor,
 * or sticky stops working.
 */
export function ServiceStack({
  services,
  closingCard,
  className,
}: {
  services: StackService[];
  /** Optional last card (e.g. "Not sure where to start?"), stacked after the services. */
  closingCard?: { title: string; body: string; cta: { href: string; label: string } };
  className?: string;
}) {
  const total = pad(services.length);
  const closing = stackVariant(services.length);
  return (
    <ol className={cn("flex flex-col gap-6 md:gap-10", className)}>
      {services.map((service, index) => {
        const keywords = SERVICE_KEYWORDS[service.slug];
        const name = keywords?.anchor ?? service.title;
        const tags = keywords?.tags ?? [];
        const v = stackVariant(index);
        const number = pad(index + 1);
        return (
          <li key={service.id} className={STACK_ITEM} style={{ "--stack-i": index } as React.CSSProperties}>
            <article className={cn(CARD, v.card)}>
              <VisualPanel icon={serviceIcon(service.icon)} chip={`${number} / ${total}`} />
              <div className={CONTENT}>
                <p className={cn(LABEL, v.label)}>
                  <span aria-hidden className="h-px w-8 bg-current" />
                  Service {number}
                </p>
                <h3 className={TITLE}>{name}</h3>
                <p className={cn("mt-5 max-w-xl text-base leading-relaxed sm:text-lg", v.body)}>{service.summary}</p>
                {tags.length > 0 && (
                  <ul aria-label={`${name} includes`} className="mt-7 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <li key={tag} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", v.pill)}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
                  <Link
                    href={`/services/${service.slug}`}
                    className={cn(
                      "group/link py-2.5 text-base font-semibold underline decoration-2 underline-offset-[6px] transition-colors sm:text-lg",
                      v.link,
                    )}
                  >
                    <ArrowLabel
                      text={`Explore ${midSentence(name)}`}
                      icon={ArrowRight}
                      className="group-hover/link:translate-x-1"
                    />
                  </Link>
                  <Link
                    href={`/contact?service=${service.slug}#contact-form`}
                    className={cn(
                      "inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline",
                      v.sub,
                    )}
                  >
                    Get a quote<span className="sr-only"> for {midSentence(name)}</span>
                  </Link>
                </div>
              </div>
            </article>
          </li>
        );
      })}

      {closingCard && (
        <li className={STACK_ITEM} style={{ "--stack-i": services.length } as React.CSSProperties}>
          <article className={cn(CARD, closing.card)}>
            <VisualPanel icon={Compass} chip="Free consultation" />
            <div className={CONTENT}>
              <p className={cn(LABEL, closing.label)}>
                <span aria-hidden className="h-px w-8 bg-current" />
                Start here
              </p>
              <h3 className={TITLE}>{closingCard.title}</h3>
              <p className={cn("mt-5 max-w-xl text-base leading-relaxed sm:text-lg", closing.body)}>
                {closingCard.body}
              </p>
              <div className="mt-9">
                <PillLink href={closingCard.cta.href} tone={closing.cta}>
                  {closingCard.cta.label}
                </PillLink>
              </div>
            </div>
          </article>
        </li>
      )}
    </ol>
  );
}

