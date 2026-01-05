import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

const mem = new Map<string, { reset: number; count: number }>();

const upstash = hasUpstash
  ? new Ratelimit({
      redis: new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL!,
        token: process.env.UPSTASH_REDIS_REST_TOKEN!,
      }),
      limiter: Ratelimit.slidingWindow(60, "60 s"),
      analytics: true,
    })
  : null;

export async function rateLimit(key: string, limit: number, _windowLabel: "60 s") {
  if (upstash) {
    const r = await upstash.limit(`${key}:${limit}`);
    return { ok: r.success };
  }

  // Fallback: best-effort. Not durable in serverless.
  const now = Date.now();
  const windowMs = 60_000;
  const item = mem.get(key);

  if (!item || now > item.reset) {
    mem.set(key, { reset: now + windowMs, count: 1 });
    return { ok: true };
  }

  if (item.count >= limit) return { ok: false };
  item.count += 1;
  return { ok: true };
}
