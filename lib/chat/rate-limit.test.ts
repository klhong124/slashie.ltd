import { expect, test } from "bun:test";
import { createRateLimiter } from "./rate-limit";

const MINUTE = 60_000;

function setUp(options = {}) {
  const clock = { time: 0 };
  return { clock, limiter: createRateLimiter({ perMinute: 2, perDay: 4, now: () => clock.time, ...options }) };
}

test("limits the questions in a minute and says how long to wait", () => {
  const { clock, limiter } = setUp();
  expect(limiter.check("a")).toEqual({ ok: true });
  clock.time = 10_000;
  expect(limiter.check("a")).toEqual({ ok: true });
  clock.time = 20_000;
  expect(limiter.check("a")).toEqual({ ok: false, period: "minute", retryAfter: 40 });
  clock.time = MINUTE;
  expect(limiter.check("a")).toEqual({ ok: true });
});

test("limits the questions in a day", () => {
  const { clock, limiter } = setUp();
  for (let question = 0; question < 4; question++) {
    clock.time = question * MINUTE;
    expect(limiter.check("a").ok).toBe(true);
  }
  clock.time = 4 * MINUTE;
  expect(limiter.check("a")).toEqual({ ok: false, period: "day", retryAfter: 24 * 3600 - 4 * 60 });
  clock.time = 24 * 60 * MINUTE;
  expect(limiter.check("a").ok).toBe(true);
});

test("counts visitors apart", () => {
  const { limiter } = setUp({ perMinute: 1 });
  expect(limiter.check("a").ok).toBe(true);
  expect(limiter.check("b").ok).toBe(true);
  expect(limiter.check("a").ok).toBe(false);
});

test("forgets quiet visitors, and the quietest when there are too many", () => {
  const { clock, limiter } = setUp({ maxVisitors: 2 });
  limiter.check("a");
  limiter.check("b");
  limiter.check("c");
  expect(limiter.size).toBe(2);
  clock.time = 24 * 60 * MINUTE;
  limiter.check("d");
  expect(limiter.size).toBe(1);
});
