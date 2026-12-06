export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export class SlidingWindowRateLimiter {
  private readonly store = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(config: RateLimitConfig) {
    this.maxRequests = Math.max(1, config.maxRequests);
    this.windowMs = Math.max(1000, config.windowMs);
  }

  check(key: string, now = Date.now()): RateLimitResult {
    const windowStart = now - this.windowMs;
    const existing = this.store.get(key) ?? [];
    const active = existing.filter((timestamp) => timestamp > windowStart);

    if (active.length >= this.maxRequests) {
      const oldest = active[0] ?? now;
      const resetAt = oldest + this.windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
      this.store.set(key, active);
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfterSeconds,
      };
    }

    active.push(now);
    this.store.set(key, active);

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      resetAt: now + this.windowMs,
      retryAfterSeconds: 0,
    };
  }

  reset(key?: string): void {
    if (key) {
      this.store.delete(key);
      return;
    }
    this.store.clear();
  }
}

export function getClientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp.slice(0, 64);
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "local-session";
}

const maxEnv = Number(process.env.NEXORA_RATE_LIMIT_MAX ?? "30");
const windowEnv = Number(process.env.NEXORA_RATE_LIMIT_WINDOW_MS ?? "60000");

export const apiRateLimiter = new SlidingWindowRateLimiter({
  maxRequests: Number.isFinite(maxEnv) && maxEnv > 0 ? maxEnv : 30,
  windowMs: Number.isFinite(windowEnv) && windowEnv > 0 ? windowEnv : 60000,
});
