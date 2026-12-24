import Link from "next/link";
import { ArrowUpRight, Check, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { businessInfo } from "@/lib/business-info";
import { SERVICE_LINKS } from "@/lib/service-keywords";
import { CONSULTATION_CTA, START_FREE_CTA, SUPPORT_HOURS } from "@/lib/site-facts";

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

export function SiteFooter() {
  const info = businessInfo();
  const operator = [info.name, info.location].filter(Boolean).join(" · ");

  return (
    <footer className="dark-panel relative overflow-hidden border-t border-white/10 text-white">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/70 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_0.9fr_1fr] lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              Shopify, ecommerce and custom software development — plus a no-code widget platform you can use free.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={CONSULTATION_CTA.href}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-emerald-50"
              >
                {CONSULTATION_CTA.label} <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href={START_FREE_CTA.href}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:border-emerald-300/40 hover:bg-white/15"
              >
                {START_FREE_CTA.label}
              </Link>
            </div>
            <address className="mt-7 space-y-2.5 text-sm not-italic text-white/65">
              <a href={`mailto:${info.email}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Mail className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> {info.email}
              </a>
              {info.phone && (
                <a href={`tel:${info.phone}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> {info.phone}
                </a>
              )}
              {info.whatsapp && (
                <a
                  href={`https://wa.me/${info.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> WhatsApp us
                </a>
              )}
              {operator && (
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> {operator}
                </p>
              )}
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden /> {SUPPORT_HOURS}
              </p>
            </address>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/60">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} jsyxi{info.name ? <> · operated by {info.name}</> : null}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Made in India</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> INR pricing</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Live previews</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
