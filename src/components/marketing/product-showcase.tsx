"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Star, ChevronDown, Tag } from "lucide-react";
import { MARKETING_IMAGES } from "@/lib/marketing-images";

const options = [
  { key: "reviews", label: "Reviews" },
  { key: "faq", label: "FAQ" },
  { key: "popup", label: "Offer" },
];

export function ProductShowcase({ tools }: { tools: string[] }) {
  const available = options.filter(item => tools.includes(item.key));
  const [selection, setSelection] = useState(available[0]?.key);
  const current = available.find(item => item.key === selection);
  return (
    <figure className="product-stage mx-auto w-full max-w-[620px]">
      <figcaption className="sr-only">Switch between example widgets on a sample storefront.</figcaption>
      <div className="product-browser">
        <div className="flex h-11 items-center justify-between border-b border-white/10 bg-slate-950/95 px-4">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium tracking-wide text-white/60">
            Demo storefront
          </span>
          <span className="h-5 w-5 rounded-full border border-white/10" aria-hidden />
        </div>

        <div className="relative min-h-[400px] overflow-hidden bg-slate-900 sm:min-h-[500px]">
          <Image
            src={MARKETING_IMAGES.merchant.src}
            preload
            alt={MARKETING_IMAGES.merchant.alt}
            fill
            sizes="(max-width: 1024px) 92vw, 48vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-300">
              Small batch. Big care.
            </span>
            <p className="mt-2 max-w-sm text-3xl font-bold tracking-tight sm:text-4xl">
              Made to be remembered.
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/72">
              Thoughtful essentials, packed by hand and delivered with care.
            </p>
            <Link href={current ? "/tools/" + current.key + "#demo" : "/tools"}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-brand-50">
              {current ? "Customise this widget" : "Browse widgets"} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {current && (
        <div className="absolute inset-x-5 top-24 z-10 flex items-start justify-between gap-3 sm:inset-x-12" aria-live="polite">
          {selection === "reviews" && (
            <div className="rounded-2xl bg-white p-4 shadow-xl">
              <div className="flex gap-1 text-amber-500" role="img" aria-label="Five stars">
                {Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900">“The quality is beautiful.”</p>
              <p className="mt-1 text-xs text-slate-500">Example review</p>
            </div>
          )}
          {selection === "faq" && (
            <details className="rounded-2xl bg-white p-4 text-sm text-ink shadow-xl">
              <summary className="flex cursor-pointer items-center gap-3 font-semibold">
                When will my order ship? <ChevronDown className="h-4 w-4" />
              </summary>
              <p className="mt-2">We ship within two business days.</p>
            </details>
          )}
          {selection === "popup" && (
            <div className="flex items-center gap-3 rounded-2xl bg-brand-800 p-4 text-sm text-white shadow-xl">
              <Tag className="h-5 w-5" />
              <p><strong>10% off your first order</strong><br />Use code WELCOME10</p>
            </div>
          )}
        </div>
      )}
      {available.length > 1 && (
        <div role="group" aria-label="Preview a widget" className="mt-5 flex flex-wrap justify-center gap-2">
          {available.map(item => (
            <button key={item.key} type="button" aria-pressed={selection === item.key}
              onClick={() => setSelection(item.key)}
              className="min-h-11 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 aria-pressed:border-brand-800 aria-pressed:bg-brand-800 aria-pressed:text-white">
              {item.label}
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
