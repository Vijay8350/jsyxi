import Link from "next/link";
import { ArrowUpRight, Check, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { businessInfo } from "@/lib/business-info";
import { SERVICE_LINKS } from "@/lib/service-keywords";
import { CONSULTATION_CTA, START_FREE_CTA, SUPPORT_HOURS } from "@/lib/site-facts";
import { SOCIAL_LINKS } from "@/lib/social-links";

// Brand icons: lucide-react v1 ships none and `simple-icons` is not installed,
// so the profiles render as labelled text pills.
const SOCIALS = [SOCIAL_LINKS.youtube, SOCIAL_LINKS.instagram];

// The footer sits in the marketing layout (every public page), so the service
// links come from a static slug list instead of a per-request DB query.
const COLS = [
  {
    title: "Product",
    links: [
      { href: "/tools", label: "Widget catalogue" },
      { href: "/pricing", label: "Pricing" },
      { href: "/shopify", label: "Shopify app" },
      { href: "/help", label: "Help centre" },
    ],
  },
  { title: "Services", links: SERVICE_LINKS },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/case-studies", label: "Playbooks" },
      { href: "/blog", label: "Blog" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/refunds", label: "Cancellations & refunds" },
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/privacy", label: "Privacy" },
    ],
  },
];

/**
 * Focus rings on night-950. The global :focus-visible rule in globals.css is
 * unlayered, so only `!important` utilities can recolour it; pills keep their shape.
 */
const NIGHT_FOCUS = "[&_:focus-visible]:outline-brand-300! [&_.rounded-full:focus-visible]:rounded-full!";

const CONTACT_ITEM = "flex min-h-11 items-center gap-2.5 sm:min-h-0";
const CONTACT_LINK = `${CONTACT_ITEM} transition-colors hover:text-white`;

export function SiteFooter() {
  const info = businessInfo();
  const operator = [info.name, info.address].filter(Boolean).join(" · ");

  return (
    <footer className={`surface-night relative isolate overflow-hidden border-t border-white/10 ${NIGHT_FOCUS}`}>
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/60 to-transparent" />
      <div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-400/10 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Closing call to action */}
        <div className="grid gap-10 border-b border-white/10 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">Start a project</p>
            <h2 className="display-lg mt-6 max-w-3xl">
              Let’s build your next <span className="serif-accent">project</span>
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-md text-lg leading-relaxed text-white/75">
              Planning a Shopify store, an ecommerce website or custom software? It starts with a free call, followed
              by a written scope and quote in INR, GST included.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ButtonLink href={CONSULTATION_CTA.href} variant="mint" size="lg" className="rounded-full px-7">
                {CONSULTATION_CTA.label} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={START_FREE_CTA.href} variant="outlineLight" size="lg" className="rounded-full px-7">
                {START_FREE_CTA.label}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_0.9fr_1fr] lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
              Shopify, ecommerce and custom software development — plus a no-code widget platform you can use free.
            </p>
            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">Follow</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={`jsyxi on ${s.label} (opens in a new tab)`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 px-4 text-sm font-medium text-white/85 transition-colors hover:border-brand-300 hover:text-white sm:min-h-10"
                  >
                    {s.label} <ArrowUpRight className="h-3.5 w-3.5 text-brand-300" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">{col.title}</p>
              <ul className="mt-5 space-y-3 text-sm text-white/70">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact */}
        <address className="flex flex-col gap-1 border-t border-white/10 py-6 text-sm not-italic text-white/75 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3">
          <a href={`mailto:${info.email}`} className={CONTACT_LINK}>
            <Mail className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />
            <span className="sr-only">Email: </span>
            {info.email}
          </a>
          {info.phone && (
            <a href={`tel:${info.phone}`} className={CONTACT_LINK}>
              <Phone className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />
              <span className="sr-only">Phone: </span>
              {info.phoneDisplay}
            </a>
          )}
          {info.whatsapp && (
            <a
              href={`https://wa.me/${info.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={CONTACT_LINK}
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-brand-300" aria-hidden /> WhatsApp us
            </a>
          )}
          {operator && (
            <p className={CONTACT_ITEM}>
              <MapPin className="h-4 w-4 shrink-0 text-brand-300" aria-hidden /> {operator}
            </p>
          )}
          <p className={CONTACT_ITEM}>
            <Clock className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />
            <span className="sr-only">Support hours: </span>
            {SUPPORT_HOURS}
          </p>
        </address>

        {/* Bottom bar. pr-20 keeps its text clear of the fixed WhatsApp and chat buttons (right-5, 56px wide)
            when the page is scrolled to the very bottom. */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-6 pr-20 text-xs text-white/70 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} jsyxi{info.name ? <> · operated by {info.name}</> : null}
            {info.gstin ? <> · GSTIN {info.gstin}</> : null}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-brand-300" aria-hidden /> Made in India
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-brand-300" aria-hidden /> INR pricing
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-brand-300" aria-hidden /> Live previews
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
