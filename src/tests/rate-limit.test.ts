import { describe, expect, it } from "vitest";
import { SlidingWindowRateLimiter } from "@/lib/rate-limit";

describe("SlidingWindowRateLimiter", () => {
  it("allows requests within quota and blocks once exceeded until window expires", () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 2, windowMs: 5000 });
    const t0 = 1_000_000;

    const first = limiter.check("client-1", t0);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = limiter.check("client-1", t0 + 100);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const blocked = limiter.check("client-1", t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    const afterWindow = limiter.check("client-1", t0 + 5100);
    expect(afterWindow.allowed).toBe(true);
  });
});
