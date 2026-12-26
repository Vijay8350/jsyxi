import Image from "next/image";
import { Play } from "lucide-react";
import { siInstagram, siYoutube } from "simple-icons";
import { SOCIAL_LINKS } from "@/lib/social-links";
import type { YouTubeVideo } from "@/lib/youtube";
import { PillLink } from "@/components/marketing/home/pill-link";

const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : DATE.format(date);
}

function BrandIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={path} />
    </svg>
  );
}

/**
 * "Watch how we work": the latest videos from the jsyxi YouTube channel as
 * thumbnail cards that open on YouTube (no iframes: no third-party scripts or
 * cookies on our page). With no videos it shows just the channel links.
 */
export function YouTubeSection({ videos }: { videos: YouTubeVideo[] }) {
  const { youtube, instagram } = SOCIAL_LINKS;
  return (
    <section aria-labelledby="youtube-heading" className="cv-auto border-y border-line/70 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">Tutorials</p>
            <h2 id="youtube-heading" className="display-lg mt-6 text-ink">
              Watch how we <span className="serif-accent text-brand-700">work</span>
            </h2>
          </div>
          <div>
            <p className="max-w-lg text-lg leading-relaxed text-slate-600">
              Short walkthroughs on Shopify discounts, bundles and website widgets, from our YouTube channel.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
              <PillLink href={youtube.href} tone="ink" external>
                <BrandIcon path={siYoutube.path} className="h-5 w-5" />
                Subscribe on YouTube
              </PillLink>
              <a
                href={instagram.href}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink sm:justify-start"
              >
                <BrandIcon path={siInstagram.path} className="h-4 w-4" />
                Follow {instagram.handle} on Instagram
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        {videos.length > 0 && (
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => {
              const date = formatDate(video.published);
              return (
                <li key={video.id}>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener"
                    className="group flex h-full flex-col rounded-[1.5rem] border border-line bg-canvas p-3 transition-colors hover:border-ink/40"
                  >
                    <div className="relative aspect-video overflow-hidden rounded-[1.1rem] bg-night-900">
                      {/* The title below names the link; the thumbnail is decorative. */}
                      <Image
                        src={video.thumbnail}
                        alt=""
                        width={480}
                        height={360}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span
                        aria-hidden
                        className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-full bg-brand-300 text-night-950 shadow-lg transition-transform duration-300 group-hover:scale-110"
                      >
                        <Play className="h-4 w-4 translate-x-px fill-current" />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                      <h3 className="line-clamp-2 text-lg font-bold leading-snug tracking-tight text-ink">{video.title}</h3>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm text-slate-600">
                        {date && <time dateTime={video.published}>{date}</time>}
                        <span className="font-semibold text-ink underline decoration-brand-600 underline-offset-4">
                          Watch on YouTube
                        </span>
                      </div>
                    </div>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
