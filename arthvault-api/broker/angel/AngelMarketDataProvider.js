"use strict";
const { EventEmitter } = require("node:events");
const { E } = require("../errors");
const { RANGES, withChange, finite } = require("../market/MarketDataProvider");

const SOURCE = { id: "angel-one-smartapi", name: "Angel One SmartAPI", personalUseOnly: true };
const INTERVALS = { "1m": "ONE_MINUTE", "15m": "FIFTEEN_MINUTE", "1h": "ONE_HOUR", "1d": "ONE_DAY" };
const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

// "19-Dec-2026 15:29:59" (IST) or ISO -> ISO string, else null. Never substitutes "now".
function parseExchangeTime(value) {
  if (typeof value !== "string" || !value) return null;
  const m = /^(\d{2})-([A-Z][a-z]{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(value.trim());
  if (m && m[2] in MONTHS) {
    const utc = Date.UTC(+m[3], MONTHS[m[2]], +m[1], +m[4], +m[5], +m[6]) - 330 * 60000;
    return new Date(utc).toISOString();
  }
  const t = Date.parse(value);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// Date -> "yyyy-MM-dd HH:mm" in IST, the format getCandleData expects.
function istStamp(date) {
  return new Date(date.getTime() + 330 * 60000).toISOString().slice(0, 16).replace("T", " ");
}

function createAngelMarketDataProvider({ session, instruments, stream, config, now = () => new Date() }) {
  const events = new EventEmitter();
  const snapshots = new Map(); // token -> last REST quote, used only for the stream scale check
  let scaleFault = false;

  function instrumentDto(i) {
    return { id: "NSE:" + i.symbol, exchange: "NSE", symbol: i.symbol, name: i.name, tickSize: i.tickSize, lotSize: i.lotSize };
  }

  stream.on("tick", async (tick) => {
    if (scaleFault) return;
    const inst = await instruments.byToken(tick.token).catch(() => null);
    if (!inst) return;
    const snap = snapshots.get(tick.token);
    if (snap && snap.lastPrice > 0 && Math.abs(tick.lastPrice / snap.lastPrice - 1) > 0.5) {
      // Prices that disagree wildly with the REST quote mean the packet format changed.
      // Stop publishing rather than show wrong prices.
      scaleFault = true;
      stream.stop("Stream prices failed the consistency check against REST quotes; stream disabled");
      events.emit("feed", feedState());
      return;
    }
    events.emit(
      "quote",
      withChange({
        instrumentId: "NSE:" + inst.symbol,
        exchange: "NSE",
        symbol: inst.symbol,
        lastPrice: tick.lastPrice,
        open: tick.open ?? null,
        high: tick.high ?? null,
        low: tick.low ?? null,
        previousClose: tick.previousClose ?? null,
        volume: tick.volume ?? null,
        exchangeTime: tick.exchangeTime,
        receivedAt: now().toISOString(),
        via: "stream",
        source: SOURCE,
      })
    );
  });
  stream.on("feed", () => events.emit("feed", feedState()));
  stream.on("auth-rejected", () => session.markExpired());
  session.on("change", (s) => {
    if (s.state === "CONNECTED") {
      scaleFault = false;
      stream.restart();
    } else stream.stop(s.detail);
    events.emit("feed", feedState());
  });

  function feedState() {
    const f = stream.feedState();
    if (!session.isConnected()) return { ...f, state: "SESSION_REQUIRED", detail: "Connect your Angel One session" };
    if (scaleFault) return { ...f, state: "ERROR", detail: "Stream disabled after a failed price consistency check" };
    return f;
  }

  async function getQuotes(symbols) {
    const list = [...new Set(symbols)].slice(0, 50);
    if (list.length === 0) return [];
    const insts = await Promise.all(list.map((s) => instruments.resolve(s)));
    const data = await session.authed("quote", {
      body: { mode: "FULL", exchangeTokens: { NSE: insts.map((i) => i.token) } },
    });
    const fetched = Array.isArray(data && data.fetched) ? data.fetched : [];
    const receivedAt = now().toISOString();
    const out = [];
    for (const inst of insts) {
      const r = fetched.find((x) => String(x.symbolToken) === inst.token);
      if (!r || finite(r.ltp) == null) continue; // missing means missing; nothing is invented
      const q = withChange({
        instrumentId: "NSE:" + inst.symbol,
        exchange: "NSE",
        symbol: inst.symbol,
        lastPrice: r.ltp,
        open: finite(r.open),
        high: finite(r.high),
        low: finite(r.low),
        previousClose: finite(r.close),
        volume: finite(r.tradeVolume),
        upperCircuit: finite(Number(r.upperCircuit)),
        lowerCircuit: finite(Number(r.lowerCircuit)),
        exchangeTime: parseExchangeTime(r.exchFeedTime) || parseExchangeTime(r.exchTradeTime),
        receivedAt,
        via: "snapshot",
        source: SOURCE,
      });
      snapshots.set(inst.token, q);
      out.push(q);
    }
    return out;
  }

  async function getCandles(symbol, range) {
    const spec = RANGES[range];
    if (!spec) throw E.validation("Unknown chart range");
    const inst = await instruments.resolve(symbol);
    const to = now();
    // 1D asks for a few days so the last session is found after weekends/holidays.
    const days = range === "1D" ? 5 : spec.days;
    const from = new Date(to.getTime() - days * 86400000);
    const rows = await session.authed("candles", {
      body: {
        exchange: "NSE",
        symboltoken: inst.token,
        interval: INTERVALS[spec.interval],
        fromdate: istStamp(from),
        todate: istStamp(to),
      },
      allowNullData: true,
    });
    let candles = (Array.isArray(rows) ? rows : [])
      .filter((r) => Array.isArray(r) && r.length >= 6)
      .map(([time, open, high, low, close, volume]) => ({
        time: parseExchangeTime(time),
        open: finite(open),
        high: finite(high),
        low: finite(low),
        close: finite(close),
        volume: finite(volume),
      }))
      .filter((c) => c.time && c.close != null);
    if (range === "1D" && candles.length) {
      const lastDay = candles[candles.length - 1].time && istStamp(new Date(candles[candles.length - 1].time)).slice(0, 10);
      candles = candles.filter((c) => istStamp(new Date(c.time)).slice(0, 10) === lastDay);
    }
    return {
      instrumentId: "NSE:" + inst.symbol,
      range,
      interval: spec.interval,
      candles,
      source: SOURCE,
      receivedAt: now().toISOString(),
    };
  }

  return {
    id: SOURCE.id,
    name: SOURCE.name,
    source: SOURCE,
    on: (ev, fn) => events.on(ev, fn),
    feedState,
    async searchInstruments(q) {
      return (await instruments.search(q)).map(instrumentDto);
    },
    async resolve(symbol) {
      return instrumentDto(await instruments.resolve(symbol));
    },
    getQuotes,
    getCandles,
    async setStreamSymbols(symbols) {
      const max = config().maxStreamSymbols;
      const tokens = [];
      for (const s of [...symbols].slice(0, max)) {
        const inst = await instruments.resolve(s).catch(() => null);
        if (inst) tokens.push(inst.token);
      }
      stream.setTokens(tokens);
    },
  };
}

module.exports = { createAngelMarketDataProvider, parseExchangeTime, istStamp, SOURCE };
