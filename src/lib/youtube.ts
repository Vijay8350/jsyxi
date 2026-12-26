// Latest videos from the public jsyxi YouTube channel, read from its RSS feed on
// the server. No API key. The fetch is cached in the Next data cache for an hour
// (ISR), so pages that use it stay static. Any failure returns [] so the caller
// can fall back to plain channel links.
import { YOUTUBE_CHANNEL_ID } from "@/lib/social-links";

export type YouTubeVideo = {
  id: string;
  title: string;
  /** ISO 8601 timestamp from the feed. */
  published: string;
  url: string;
  thumbnail: string;
};

const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

function tag(xml: string, name: string): string | null {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return match ? decodeXml(match[1]) : null;
}

/** Parse <entry> elements of a YouTube channel feed. Exported for reuse; pure. */
export function parseYouTubeFeed(xml: string): YouTubeVideo[] {
  const videos: YouTubeVideo[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = tag(entry, "yt:videoId");
    const title = tag(entry, "title");
    const published = tag(entry, "published") ?? "";
    if (!id || !VIDEO_ID.test(id) || !title) continue;
    // Skip untitled uploads that only carry the channel name.
    if (title.toLowerCase() === "jsyxi") continue;
    videos.push({
      id,
      title,
      published,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }
  return videos.sort((a, b) => b.published.localeCompare(a.published));
}

/** The newest `limit` videos, or [] if the feed can't be read. */
export async function latestYouTubeVideos(limit = 3): Promise<YouTubeVideo[]> {
  try {
    const res = await fetch(FEED_URL, {
      next: { revalidate: 3600 },
      // Never let a slow feed hold up a build or a revalidation.
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    return parseYouTubeFeed(await res.text()).slice(0, limit);
  } catch {
    return [];
  }
}
