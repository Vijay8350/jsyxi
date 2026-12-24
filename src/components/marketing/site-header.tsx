"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { CONSULTATION_CTA, START_FREE_CTA } from "@/lib/site-facts";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/tools", label: "Widgets" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/case-studies", label: "Playbooks" },
  { href: "/blog", label: "Blog" },
  { href: "/shopify", label: "Shopify app" },
];

/** Extra links that only fit in the mobile panel. */
const MOBILE_EXTRA = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        window.requestAnimationFrame(() => menuButtonRef.current?.focus());
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    // No backdrop-filter on <header> itself: a filtered ancestor becomes the
    // containing block for `fixed` descendants, which collapsed the mobile
    // overlay to 0px. The frosted background lives in the first child instead.
    <header className="sticky top-0 z-40 border-b border-white/60 shadow-[0_1px_0_rgba(15,118,110,0.05)]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-white/80 backdrop-blur-xl" />
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6 xl:gap-9">
          <Logo />
          <nav className="hidden items-center gap-0.5 text-sm font-medium text-slate-600 lg:flex xl:gap-1" aria-label="Primary navigation">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(pathname, n.href) ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-2 transition-colors xl:px-3.5",
                  isActive(pathname, n.href)
                    ? "bg-brand-50 text-brand-800"
                    : "hover:bg-white hover:text-brand-700",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ButtonLink href="/login" variant="ghost" size="sm" className="hidden lg:inline-flex">
            Log in
          </ButtonLink>
          <ButtonLink
            href={CONSULTATION_CTA.href}
            variant="secondary"
            size="sm"
            className="hidden rounded-full px-4 xl:inline-flex"
          >
            Book a call
          </ButtonLink>
          <ButtonLink href={START_FREE_CTA.href} size="sm" className="hidden rounded-full px-4 sm:inline-flex">
            {START_FREE_CTA.label} <ArrowUpRight className="h-3.5 w-3.5" />
          </ButtonLink>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-slate-700 shadow-sm transition hover:border-brand-200 hover:text-brand-700 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <>
          <button
            type="button"
            className="fixed inset-x-0 bottom-0 top-[4.5rem] h-[calc(100dvh-4.5rem)] w-full cursor-default bg-slate-950/30 lg:hidden"
            aria-label="Close navigation"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-navigation"
            className="animate-scale-in absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white px-4 py-4 shadow-2xl shadow-slate-950/12 lg:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 text-sm font-medium" aria-label="Mobile navigation">
              {[...NAV, ...MOBILE_EXTRA].map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={isActive(pathname, n.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center rounded-xl px-3 py-2.5 transition-colors",
                    isActive(pathname, n.href) ? "bg-brand-50 text-brand-800" : "hover:bg-slate-50",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {n.label}
                </Link>
              ))}
              <div className="mt-3 grid gap-2 border-t border-line pt-4">
                <ButtonLink href={START_FREE_CTA.href} className="h-11" onClick={() => setOpen(false)}>
                  {START_FREE_CTA.label}
                </ButtonLink>
                <ButtonLink
                  href={CONSULTATION_CTA.href}
                  variant="secondary"
                  className="h-11"
                  onClick={() => setOpen(false)}
                >
                  {CONSULTATION_CTA.label}
                </ButtonLink>
                <ButtonLink href="/login" variant="ghost" className="h-11" onClick={() => setOpen(false)}>
                  Log in
                </ButtonLink>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
