"use strict";

/*
 * MarketDataProvider: the only market-data shape the routes and the web app see.
 * Nothing here is Angel-specific, so a licensed NSE/vendor feed can replace the Angel One
 * adapter by implementing the same methods and returning the same objects.
 *
 *   id, name                                   provider identity shown in the UI
 *   searchInstruments(query) -> Instrument[]   NSE cash equities only
 *   resolve(symbol)          -> Instrument      throws NOT_FOUND
 *   getQuotes(symbols)       -> Quote[]         REST snapshot, never cached or invented
 *   getCandles(symbol, range)-> CandleSeries
 *   setStreamSymbols(symbols)                   desired live subscriptions (union of viewers)
 *   on("quote", fn) / on("feed", fn)            live updates and feed-state changes
 *   feedState()              -> FeedState
 *
 * Instrument   { id: "NSE:RELIANCE", exchange: "NSE", symbol: "RELIANCE", name, tickSize, lotSize }
 * Quote        { instrumentId, exchange, symbol, lastPrice, open, high, low, previousClose,
 *                change, changePercent, volume, exchangeTime, receivedAt, via: "stream"|"snapshot",
 *                source }
 * CandleSeries { instrumentId, range, interval, candles: [{ time, open, high, low, close, volume }],
 *                source, receivedAt }
 * FeedState    { state: "CONNECTED"|"CONNECTING"|"RECONNECTING"|"DISCONNECTED"|"SESSION_REQUIRED"|"ERROR",
 *                since, detail, lastMessageAt }
 */

const RANGES = {
  "1D": { interval: "1m", days: 1 },
  "1W": { interval: "15m", days: 7 },
  "1M": { interval: "1h", days: 31 },
  "6M": { interval: "1d", days: 183 },
  "1Y": { interval: "1d", days: 366 },
  "5Y": { interval: "1d", days: 1830 },
};

function finite(n) {
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function withChange(q) {
  const last = finite(q.lastPrice);
  const prev = finite(q.previousClose);
  const change = last != null && prev ? +(last - prev).toFixed(2) : null;
  const changePercent = change != null ? +((change / prev) * 100).toFixed(2) : null;
  return { ...q, change, changePercent };
}

/*
 * Freshness is decided on the server and sent with every quote, so the UI never has to
 * guess. A quote is only LIVE when the feed is connected, the market is open and this
 * symbol updated recently. Anything else is labelled; old values are never shown as live.
 */
function freshness(quote, { feed, market, now = Date.now(), staleAfterMs }) {
  if (!quote) return { status: "NO_DATA", ageMs: null };
  const t = Date.parse(quote.receivedAt);
  const ageMs = Number.isFinite(t) ? Math.max(0, now - t) : null;
  if (!feed || feed.state !== "CONNECTED") return { status: "DISCONNECTED", ageMs };
  if (market.phase !== "OPEN") return { status: "CLOSED", ageMs };
  if (quote.via !== "stream" || ageMs == null || ageMs > staleAfterMs) return { status: "STALE", ageMs };
  return { status: "LIVE", ageMs };
}

module.exports = { RANGES, withChange, freshness, finite };
