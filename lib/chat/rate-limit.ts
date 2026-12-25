const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type Options = {
  perMinute: number;
  perDay: number;
  /** Visitors remembered at once, so a flood of addresses can't fill the memory. */
  maxVisitors?: number;
  now?: () => number;
};

export type RateLimitResult =
  | { ok: true }
  /** `retryAfter` is in seconds. */
  | { ok: false; period: "minute" | "day"; retryAfter: number };

/**
 * Counts questions per visitor over a sliding minute and a sliding day.
 *
 * Temporary compromise (2026-12-25): the counts live in this process. Each
 * server instance has its own and a cold start resets them, so a patient abuser
 * gets more than the limits say. The site has no store to share them in yet;
 * the README says what holds the bill down meanwhile.
 */
export function createRateLimiter({ perMinute, perDay, maxVisitors = 5_000, now = Date.now }: Options) {
  /** When each visitor's questions of the last day arrived. The quietest visitor comes first. */
  const visitors = new Map<string, number[]>();

  /** Forgets everyone who has been quiet for a day, and the quietest when there are too many. */
  function tidy(time: number) {
    for (const [visitor, sent] of visitors) {
      const isStale = time - sent[sent.length - 1] >= DAY;
      if (!isStale && visitors.size <= maxVisitors) return;
      visitors.delete(visitor);
    }
  }

  return {
    check(visitor: string): RateLimitResult {
      const time = now();
      const today = (visitors.get(visitor) ?? []).filter((sent) => time - sent < DAY);
      const lastMinute = today.filter((sent) => time - sent < MINUTE);

      const wait = (sent: number, period: number) => Math.ceil((sent + period - time) / 1000);
      if (today.length >= perDay) return { ok: false, period: "day", retryAfter: wait(today[0], DAY) };
      if (lastMinute.length >= perMinute) {
        return { ok: false, period: "minute", retryAfter: wait(lastMinute[0], MINUTE) };
      }

      // Deleting first moves the visitor to the end of the map's order.
      visitors.delete(visitor);
      visitors.set(visitor, [...today, time]);
      tidy(time);
      return { ok: true };
    },
    /** Visitors remembered right now. */
    get size() {
      return visitors.size;
    },
  };
}
