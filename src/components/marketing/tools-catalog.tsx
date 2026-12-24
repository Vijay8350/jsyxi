"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toolIcon } from "@/lib/tools/icons";
import { cn } from "@/lib/utils";

export type CatalogTool = {
  id: string;
  key: string;
  name: string;
  description: string;
  categorySlug: string;
  badges: string[];
};
type Category = { slug: string; name: string };

/** Every widget is no-code, so that badge carries no information. */
const HIDDEN_BADGES = new Set(["No-code"]);

function badgeTone(b: string): "amber" | "green" | "brand" | "slate" {
  if (b === "Popular") return "amber";
  if (b === "New") return "green";
  if (b === "Conversion") return "brand";
  return "slate";
}

export function ToolsCatalog({ tools, categories }: { tools: CatalogTool[]; categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      const matchesCat = cat === "all" || t.categorySlug === cat;
      const matchesQ = !q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [tools, query, cat]);

  return (
    <div>
      <div className="relative mx-auto max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search widgets…"
          className="pl-9"
          aria-label="Search widgets"
          aria-controls="tools-catalog-results"
        />
      </div>

      {/* Sticks below the 4.5rem site header while the grid scrolls. Scrolls sideways on phones. */}
      <div
        className="sticky top-[4.5rem] z-30 -mx-4 mt-6 border-b border-line/60 bg-canvas/90 px-3 py-2 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-2"
      >
        <div
          className="flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible"
          role="group"
          aria-label="Filter widgets by category"
        >
          <Chip active={cat === "all"} onClick={() => setCat("all")} controls="tools-catalog-results">
            All
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.slug}
              active={cat === c.slug}
              onClick={() => setCat(c.slug)}
              controls="tools-catalog-results"
            >
              {c.name}
            </Chip>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {filtered.length} {filtered.length === 1 ? "widget" : "widgets"} shown.
      </p>

      <div id="tools-catalog-results" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const Icon = toolIcon(t.key);
          const badges = t.badges.filter((b) => !HIDDEN_BADGES.has(b)).slice(0, 2);
          return (
            <Link
              key={t.id}
              href={`/tools/${t.key}`}
              // content-visibility with a card-sized placeholder (the shared .cv-auto
              // utility reserves 900px, which suits page sections, not cards).
              className="group flex flex-col rounded-xl border border-line bg-white p-5 shadow-sm transition-[border-color,box-shadow,transform] duration-300 ease-out [contain-intrinsic-size:auto_11rem] [content-visibility:auto] hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-slate-200/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 motion-reduce:transform-none motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-[background-color,color,transform] duration-300 ease-out group-hover:scale-105 group-hover:bg-brand-100 group-hover:text-brand-700 motion-reduce:transform-none motion-reduce:transition-none">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                {badges.length > 0 && (
                  <div className="flex flex-wrap justify-end gap-1">
                    {badges.map((b) => (
                      <Badge key={b} tone={badgeTone(b)}>
                        {b}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <h3 className="mt-4 font-semibold text-ink transition-colors duration-200 group-hover:text-brand-700 motion-reduce:transition-none">
                {t.name}
              </h3>
              <p className="mt-1 text-sm text-slate-500 line-clamp-2">{t.description}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-brand-600">
                Try it live
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-sm text-slate-500" role="status">
          No widgets match your search.
        </p>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  controls,
  children,
}: {
  active: boolean;
  onClick: () => void;
  controls: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-controls={controls}
      className={cn(
        "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 motion-reduce:transform-none motion-reduce:transition-none",
        active
          ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-600/20"
          : "border-line bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700",
      )}
    >
      {children}
    </button>
  );
}
