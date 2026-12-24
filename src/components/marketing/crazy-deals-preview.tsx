"use client";

import Image from "next/image";
import { useState } from "react";
import { DEAL_GUIDES } from "@/lib/crazy-deals";

export function CrazyDealsPreview() {
  const [index, setIndex] = useState(0);
  const guide = DEAL_GUIDES[index];
  return (
    <figure className="min-w-0 rounded-3xl border border-orange-100 bg-white p-2 shadow-xl shadow-brand-950/10">
      <a href={"/crazy-deals/" + guide.image + ".jpg"} target="_blank" rel="noopener noreferrer"
        aria-label={"Open full-size screenshot in a new tab. " + guide.alt}
        className="block overflow-hidden rounded-2xl focus-visible:outline-brand-700">
        <Image src={"/crazy-deals/" + guide.image + ".jpg"} width={1600} height={900}
          alt={guide.alt} sizes="(min-width: 1280px) 660px, (min-width: 1024px) 53vw, 96vw"
          loading="eager" fetchPriority="high" className="w-full" />
      </a>
      <figcaption className="px-1 py-3">
        <div role="group" aria-label="Choose an app screenshot" className="flex flex-wrap justify-center gap-1.5">
          {DEAL_GUIDES.map((item, i) => (
            <button key={item.slug} type="button" onClick={() => setIndex(i)} aria-pressed={i === index}
              className="min-h-10 rounded-full px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 aria-pressed:bg-brand-800 aria-pressed:text-white">
              {item.label}
            </button>
          ))}
        </div>
        <span className="sr-only" aria-live="polite">{guide.alt}</span>
      </figcaption>
    </figure>
  );
}
