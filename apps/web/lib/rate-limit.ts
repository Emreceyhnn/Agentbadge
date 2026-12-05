import type { NextRequest } from 'next/server';

interface Window {
  count: number;
  resetAt: number;
}

/**
 * Fixed-window, per-IP rate limiter held in instance memory. It is a cheap
 * first line of defence against scripted abuse of the GitHub token; limits are
 * per serverless instance, so the effective global limit is somewhat higher.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, Window>();

  return function check(key: string): { ok: boolean; retryAfterSeconds: number } {
    const now = Date.now();

    // Opportunistic cleanup so the map cannot grow without bound.
    if (windows.size > 10_000) {
      for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
    }

    const current = windows.get(key);
    if (!current || current.resetAt <= now) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return { ok: true, retryAfterSeconds: 0 };
    }

    current.count += 1;
    if (current.count > limit) {
      return { ok: false, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
    }
    return { ok: true, retryAfterSeconds: 0 };
  };
}

/**
 * Resolves the visitor IP. The production domain is proxied through Cloudflare,
 * so x-forwarded-for holds a (rotating) Cloudflare edge IP; Cloudflare passes the
 * real visitor in cf-connecting-ip. Requests made straight to *.vercel.app fall
 * back to the Vercel-provided headers.
 */
export function clientIp(request: NextRequest): string {
  const cloudflare = request.headers.get('cf-connecting-ip');
  if (cloudflare) return cloudflare.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}
