// Simple in-memory limiter. On Vercel each server instance keeps its own counts,
// so this stops casual abuse but is not a hard cap. For a hard cap, use Upstash Redis.
const WINDOW_MS = 60 * 60 * 1000;
const PER_IP = Number(process.env.RATE_LIMIT_PER_HOUR ?? 10);
const hits = new Map<string, number[]>();

export function checkRateLimit(ip: string): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_IP) {
    return { ok: false, retryAfterSec: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return { ok: true, retryAfterSec: 0 };
}
