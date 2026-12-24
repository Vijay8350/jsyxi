// IndexNow key file (https://www.indexnow.org). Bing, Yandex, Seznam and Naver fetch it to confirm that
// URL submissions from `npm run seo:indexnow` really come from this site. Bing's index also feeds
// Copilot and ChatGPT search. Set INDEXNOW_KEY (8-128 chars of a-z, A-Z, 0-9, -) on the server.
export const dynamic = "force-dynamic";

export function GET() {
  const key = process.env.INDEXNOW_KEY;
  if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
