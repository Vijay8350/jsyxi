import { PROJECT_STEPS } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

const TONES = {
  night: {
    section: "surface-night",
    rule: "border-white/15",
    number: "[-webkit-text-stroke:1.5px_var(--color-brand-300)]",
    body: "text-white/70",
    intro: "text-white/70",
  },
  cream: {
    section: "surface-cream",
    rule: "border-ink/15",
    number: "[-webkit-text-stroke:1.5px_var(--color-brand-700)]",
    body: "text-slate-600",
    intro: "text-slate-600",
  },
} as const;

/** The four agency project steps (PROJECT_STEPS) as big numbered columns. */
export function ProcessSection({
  tone = "night",
  title,
  intro,
  id = "process-heading",
}: {
  tone?: keyof typeof TONES;
  title?: React.ReactNode;
  intro?: React.ReactNode;
  /** Heading id, unique per page. */
  id?: string;
}) {
  const t = TONES[tone];
  return (
    <section aria-labelledby={id} className={cn("cv-auto", t.section)}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">How we work</p>
            <h2 id={id} className="display-lg mt-6">
              {title ?? (
                <>
                  From first call to <span className="serif-accent">launch</span>
                </>
              )}
            </h2>
          </div>
          <p className={cn("max-w-lg text-lg leading-relaxed", t.intro)}>
            {intro ??
              "Every project follows the same four steps, starting with a free call and a written scope, timeline and quote."}
          </p>
        </div>
        <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {PROJECT_STEPS.map((step, index) => (
            <li key={step.title} className={cn("border-t pt-7", t.rule)}>
              <span
                aria-hidden
                className={cn(
                  "block text-[clamp(3.5rem,6vw,5.5rem)] font-extrabold leading-none tracking-[-0.05em] text-transparent",
                  t.number,
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-xl font-bold tracking-tight">{step.title}</h3>
              <p className={cn("mt-3 leading-relaxed", t.body)}>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
