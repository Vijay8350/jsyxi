// In-memory rate limiting for public endpoints that cost money (AI replies) or create rows (form
// leads). jsyxi runs as a single Node process behind Nginx, so a process-local store is enough;
// counters reset on restart, which only ever makes limits more lenient.

type Window = { count: number; resetAt: number };
const windows = new Map<string, Window>();
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
}

export type Limit = { key: string; max: number; windowMs: number };

/** Count one hit against every limit; returns false (and counts nothing) if any limit is exhausted. */
export function allowRequest(limits: Limit[], now = Date.now()): boolean {
  sweep(now);
  const current = limits.map((l) => {
    let w = windows.get(l.key);
    if (!w || w.resetAt <= now) w = { count: 0, resetAt: now + l.windowMs };
    return { l, w };
  });
  if (current.some(({ l, w }) => w.count >= l.max)) return false;
  for (const { l, w } of current) {
    w.count += 1;
    windows.set(l.key, w);
  }
  return true;
}

/** Client IP as seen by Nginx (X-Real-IP is set from $remote_addr; the app only listens on 127.0.0.1). */
export function clientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** AI replies: per visitor, per widget (or "site"), and a global daily ceiling on provider spend. */
export function allowAiReply(req: Request, scope: string): boolean {
  const ip = clientIp(req);
  return allowRequest([
    { key: `ai:ip:min:${ip}`, max: 8, windowMs: MIN },
    { key: `ai:ip:hour:${ip}`, max: 60, windowMs: HOUR },
    { key: `ai:scope:hour:${scope}`, max: 300, windowMs: HOUR },
    { key: "ai:global:day", max: 5000, windowMs: DAY },
  ]);
}

/** Embedded form submissions: per visitor and per widget. */
export function allowFormSubmit(req: Request, embedKey: string): boolean {
  const ip = clientIp(req);
  return allowRequest([
    { key: `form:ip:min:${ip}`, max: 5, windowMs: MIN },
    { key: `form:ip:hour:${ip}`, max: 30, windowMs: HOUR },
    { key: `form:key:hour:${embedKey}`, max: 200, windowMs: HOUR },
  ]);
}
