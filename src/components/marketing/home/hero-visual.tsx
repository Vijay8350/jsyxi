import { Code2, MessageCircle, Star, Timer } from "lucide-react";

/**
 * Decorative hero composition: a demo storefront with example jsyxi widgets
 * floating over it (reviews, WhatsApp chat, countdown and the one-line embed).
 * Pure CSS, no images and no client JS; a fixed aspect ratio means no layout
 * shift. Hidden from assistive tech: the hero copy carries the meaning, and the
 * widget content is sample text, not customer data.
 */
export function HeroVisual() {
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/11] w-full max-w-[36rem] select-none sm:aspect-[6/5] lg:aspect-[10/11]">
      {/* soft mint glow */}
      <div className="absolute inset-[-12%] bg-[radial-gradient(closest-side,rgba(45,212,191,0.24),transparent)]" />

      {/* demo storefront */}
      <div className="absolute inset-x-[7%] bottom-[11%] top-[5%] overflow-hidden rounded-[1.5rem] border border-white/10 bg-night-800 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] sm:rounded-[1.75rem]">
        <div className="flex h-9 items-center gap-1.5 border-b border-white/10 bg-night-900/80 px-4 sm:h-10">
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="mx-auto rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 text-[10px] font-medium tracking-wide text-white/55">
            Demo storefront
          </span>
        </div>
        <div className="grid gap-3 p-4 sm:gap-4 sm:p-5">
          <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--color-brand-800),var(--color-night-700)_70%)] p-4 sm:p-6">
            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-brand-300/20" />
            <div className="h-2 w-16 rounded-full bg-brand-300/70" />
            <div className="mt-3 h-3.5 w-[70%] rounded-full bg-white/85 sm:h-4" />
            <div className="mt-2 h-3.5 w-[48%] rounded-full bg-white/85 sm:h-4" />
            <div className="mt-4 h-7 w-24 rounded-full bg-brand-300 sm:w-28" />
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {[0, 1, 2].map((tile) => (
              <div key={tile}>
                <div className="aspect-square rounded-lg bg-white/[0.06] ring-1 ring-inset ring-white/[0.06]" />
                <div className="mt-2 h-2 w-[80%] rounded-full bg-white/25" />
                <div className="mt-1.5 h-2 w-[45%] rounded-full bg-brand-300/50" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* reviews widget */}
      <div
        className="animate-float absolute right-0 top-[11%] w-[56%] rounded-2xl bg-white p-3 text-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.7)] sm:w-[50%] sm:p-4"
        style={{ animationDelay: "-1.5s" }}
      >
        <div className="flex gap-0.5 text-amber-500">
          {[0, 1, 2, 3, 4].map((star) => (
            <Star key={star} className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
          ))}
        </div>
        <p className="mt-2 text-xs font-semibold leading-snug sm:text-sm">“Lovely quality and quick delivery.”</p>
        <p className="mt-1.5 text-[10px] text-slate-500 sm:text-xs">Example review · Reviews widget</p>
      </div>

      {/* WhatsApp chat widget */}
      <div
        className="animate-float absolute left-0 top-[44%] flex w-[58%] items-center gap-2.5 rounded-2xl bg-white p-2.5 text-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.7)] sm:w-[52%] sm:gap-3 sm:p-3"
        style={{ animationDelay: "-4s" }}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#25D366] text-white sm:h-10 sm:w-10">
          <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-semibold sm:text-sm">Questions? Chat with us</span>
          <span className="block text-[10px] text-slate-500 sm:text-xs">WhatsApp chat widget</span>
        </span>
      </div>

      {/* countdown widget */}
      <div className="absolute bottom-[19%] left-[3%] hidden rounded-2xl border border-brand-300/25 bg-night-950/95 px-4 py-3 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)] sm:block">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
          <Timer className="h-3.5 w-3.5 text-brand-300" /> Sale ends in
        </p>
        <p className="mt-1.5 font-mono text-xl font-bold tracking-wider text-brand-300">02 : 14 : 36</p>
      </div>

      {/* one-line embed */}
      <div className="absolute bottom-0 right-[3%] w-[78%] rounded-2xl border border-white/10 bg-night-950 p-3 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.8)] sm:w-[64%] sm:p-4">
        <p className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 sm:text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-brand-300" /> One-line embed
          </span>
          <span className="rounded-full bg-brand-300 px-2 py-0.5 text-[9px] tracking-[0.12em] text-night-950 sm:text-[10px]">
            Published
          </span>
        </p>
        {/* div, not p: the global p { text-wrap: pretty } rule is unlayered and would undo truncate. */}
        <div className="mt-2 truncate font-mono text-[10px] text-white/80 sm:text-xs">
          <span className="text-brand-300">&lt;script</span> async src=&quot;jsyxi.com/embed/v1.js&quot; data-jsyxi=&quot;…&quot;
          <span className="text-brand-300">&gt;</span>
        </div>
      </div>
    </div>
  );
}
