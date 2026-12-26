import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PORTFOLIO } from "@/lib/social-links";
import { cn } from "@/lib/utils";
import { ArrowLabel } from "@/components/marketing/home/arrow-label";
import { padNumber, STACK_ITEM, stackVariant } from "@/components/marketing/home/stack-variants";

/** Host shown in the mock browser bar above each screenshot. */
function displayHost(href: string) {
  if (href.startsWith("/")) return `jsyxi.com${href}`;
  try {
    return new URL(href).host.replace(/^www\./, "");
  } catch {
    return href;
  }
}

const LINK =
  "group/link py-2.5 text-base font-semibold underline decoration-2 underline-offset-[6px] transition-colors sm:text-lg";

/**
 * The team's own products as large sticky stacked cards (.stack-card, sticky
 * from 768px up). Server component. Do not put overflow-hidden / cv-auto on an
 * ancestor, or sticky stops working.
 */
export function PortfolioStack({ className }: { className?: string }) {
  const total = padNumber(PORTFOLIO.length);
  return (
    <ol className={cn("flex flex-col gap-6 md:gap-10", className)}>
      {PORTFOLIO.map((project, index) => {
        const v = stackVariant(index);
        const external = !project.href.startsWith("/");
        const secondary = project.internal && project.internal !== project.href ? project.internal : null;
        return (
          <li key={project.slug} className={STACK_ITEM} style={{ "--stack-i": index } as React.CSSProperties}>
            <article
              className={cn(
                "grid gap-3 rounded-[1.75rem] p-3 shadow-[0_-28px_60px_-44px_rgba(0,0,0,0.75)] sm:rounded-[2rem] sm:p-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-4 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]",
                v.card,
              )}
            >
              <div className="flex flex-col justify-center px-3 pb-2 pt-5 sm:px-5 md:py-9 md:pl-6 md:pr-3 lg:pl-9">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span
                    aria-hidden
                    className="rounded-full border border-current/25 px-3 py-1 font-mono text-xs font-semibold tracking-[0.18em] opacity-90"
                  >
                    {padNumber(index + 1)} / {total}
                  </span>
                  <span className={cn("text-xs font-bold uppercase tracking-[0.26em]", v.label)}>{project.kind}</span>
                </p>
                <h3 className="mt-5 text-[clamp(1.9rem,3.4vw,3.1rem)] font-extrabold leading-[1.02] tracking-[-0.04em]">
                  {project.title}
                </h3>
                <p className={cn("mt-4 max-w-xl text-base leading-relaxed", v.body)}>{project.summary}</p>
                <ul aria-label={`${project.title} highlights`} className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li key={tag} className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", v.pill)}>
                      {tag}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-2">
                  {external ? (
                    <a href={project.href} target="_blank" rel="noopener" className={cn(LINK, v.link)}>
                      <ArrowLabel
                        text={`Visit ${project.title}`}
                        icon={ArrowUpRight}
                        className="group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                      />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link href={project.href} className={cn(LINK, v.link)}>
                      <ArrowLabel
                        text={`Visit ${project.title}`}
                        icon={ArrowRight}
                        className="group-hover/link:translate-x-1"
                      />
                    </Link>
                  )}
                  {secondary && (
                    <Link
                      href={secondary}
                      className={cn("inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline", v.sub)}
                    >
                      More about {project.title}
                    </Link>
                  )}
                </div>
              </div>

              {/* Screenshot on a tinted panel, in a browser frame. */}
              <div className="glow-panel flex items-center rounded-[1.5rem] p-3 ring-1 ring-inset ring-white/10 sm:p-6 lg:p-8">
                <figure className="w-full overflow-hidden rounded-xl bg-night-900 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
                  <div aria-hidden className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-night-800 px-3 sm:h-8">
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                    <span className="h-2 w-2 rounded-full bg-white/25" />
                    <span className="ml-3 truncate rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/60 sm:text-[11px]">
                      {displayHost(project.href)}
                    </span>
                  </div>
                  <Image
                    src={project.image}
                    alt={`Screenshot of ${project.title}`}
                    width={1440}
                    height={900}
                    sizes="(min-width: 1024px) 55vw, (min-width: 768px) 50vw, 100vw"
                    className="block h-auto w-full"
                  />
                </figure>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
