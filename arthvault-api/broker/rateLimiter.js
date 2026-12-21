"use strict";

// Per-endpoint pacing: calls with the same key run one at a time, at least `minIntervalMs`
// apart. Limits are deliberately below the broker's published per-second limits.
function createRateLimiter(limits, { now = Date.now, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const lanes = new Map();
  return {
    async schedule(key, fn) {
      const minInterval = limits[key] ?? 1000;
      const lane = lanes.get(key) || { tail: Promise.resolve(), last: 0 };
      lanes.set(key, lane);
      const run = lane.tail.then(async () => {
        const wait = lane.last + minInterval - now();
        if (wait > 0) await sleep(wait);
        lane.last = now();
        return fn();
      });
      lane.tail = run.catch(() => {});
      return run;
    },
  };
}

// Conservative pacing per SmartAPI endpoint (ms between calls).
const ANGEL_LIMITS = {
  login: 1500,
  profile: 600,
  logout: 1000,
  quote: 400,
  candles: 500,
  orderBook: 1200,
  orderDetails: 500,
  placeOrder: 1000,
  charges: 1000,
  holdings: 1200,
};

module.exports = { createRateLimiter, ANGEL_LIMITS };
