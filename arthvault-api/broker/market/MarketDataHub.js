"use strict";
const { freshness } = require("./MarketDataProvider");
const { nseMarketStatus } = require("./marketStatus");

/*
 * Fans one provider stream out to browser tabs over Server-Sent Events.
 * Subscriptions are reference-counted, so the broker sees one subscription per symbol no
 * matter how many tabs are open. Every quote carries a server-computed freshness label.
 */
function createMarketDataHub({ provider, config, now = () => new Date(), timers = globalThis }) {
  const clients = new Set();
  const latest = new Map(); // symbol -> last quote seen (always sent with its freshness)
  let ticker = null;

  function market() {
    return nseMarketStatus(now(), config().nseHolidays);
  }
  function decorate(q) {
    return { ...q, freshness: freshness(q, { feed: provider.feedState(), market: market(), now: now().getTime(), staleAfterMs: config().staleAfterMs }) };
  }
  function statusPayload() {
    return { feed: provider.feedState(), market: market(), source: provider.source, serverTime: now().toISOString() };
  }
  function write(client, event, data) {
    if (client.closed) return;
    client.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
  function resubscribe() {
    const union = new Set();
    for (const c of clients) c.symbols.forEach((s) => union.add(s));
    provider.setStreamSymbols([...union]).catch(() => {});
    if (clients.size && !ticker) ticker = timers.setInterval(tick, 5000);
    if (!clients.size && ticker) {
      timers.clearInterval(ticker);
      ticker = null;
    }
  }
  // Periodic re-evaluation so a quote turns STALE/DISCONNECTED even when nothing arrives.
  function tick() {
    const status = statusPayload();
    for (const c of clients) {
      write(c, "status", status);
      for (const s of c.symbols) if (latest.has(s)) write(c, "quote", decorate(latest.get(s)));
    }
  }

  provider.on("quote", (q) => {
    latest.set(q.symbol, q);
    const out = decorate(q);
    for (const c of clients) if (c.symbols.has(q.symbol)) write(c, "quote", out);
  });
  let lastFeedState = null;
  provider.on("feed", () => {
    const status = statusPayload();
    for (const c of clients) write(c, "status", status);
    // On (re)connect, fetch snapshots for anything viewers have no quote for yet
    // (e.g. the session was connected after the page opened, or the market is closed).
    if (status.feed.state === "CONNECTED" && lastFeedState !== "CONNECTED") {
      for (const c of clients) seed(c, [...c.symbols]);
    }
    lastFeedState = status.feed.state;
  });

  async function seed(client, symbols) {
    const missing = symbols.filter((s) => !latest.has(s));
    if (missing.length) {
      try {
        for (const q of await provider.getQuotes(missing)) if (!latest.has(q.symbol) || latest.get(q.symbol).via !== "stream") latest.set(q.symbol, q);
      } catch (err) {
        write(client, "notice", { code: err.code || "ERROR", message: err.message || "Snapshot unavailable" });
      }
    }
    for (const s of symbols) if (latest.has(s)) write(client, "quote", decorate(latest.get(s)));
  }

  return {
    // `symbols` must already be validated/normalized NSE symbols.
    attach(req, res, symbols) {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      });
      res.write("retry: 5000\n\n");
      const client = { res, symbols: new Set(symbols), closed: false };
      clients.add(client);
      const keepAlive = timers.setInterval(() => !client.closed && res.write(": keep-alive\n\n"), 20000);
      req.on("close", () => {
        client.closed = true;
        timers.clearInterval(keepAlive);
        clients.delete(client);
        resubscribe();
      });
      write(client, "status", statusPayload());
      resubscribe();
      seed(client, symbols);
    },
    async snapshot(symbols) {
      const quotes = await provider.getQuotes(symbols);
      for (const q of quotes) if (!latest.has(q.symbol) || latest.get(q.symbol).via !== "stream") latest.set(q.symbol, q);
      return { quotes: quotes.map(decorate), ...statusPayload() };
    },
    status: statusPayload,
    decorate,
  };
}

module.exports = { createMarketDataHub };
