import React, { useEffect, useRef, useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { api, fmt } from "./api";

const FRESHNESS = {
  LIVE: { label: "LIVE", cls: "pt-badge--live", hint: "Streaming from the exchange feed" },
  STALE: { label: "STALE", cls: "pt-badge--stale", hint: "No recent update for this symbol" },
  DISCONNECTED: { label: "NOT LIVE", cls: "pt-badge--down", hint: "Feed disconnected; last known value" },
  CLOSED: { label: "CLOSED", cls: "pt-badge--closed", hint: "Market closed; last traded price" },
  NO_DATA: { label: "NO DATA", cls: "pt-badge--down", hint: "No quote received" },
};

export function FreshnessBadge({ quote }) {
  const f = (quote && quote.freshness) || { status: "NO_DATA" };
  const meta = FRESHNESS[f.status] || FRESHNESS.NO_DATA;
  const age = f.status === "STALE" || f.status === "DISCONNECTED" ? " · " + fmt.age(f.ageMs) + " old" : "";
  return (
    <span className={"pt-badge " + meta.cls} title={meta.hint}>
      {meta.label}
      {age}
    </span>
  );
}

const FEED_TEXT = {
  CONNECTED: "Live feed connected",
  CONNECTING: "Connecting to live feed…",
  RECONNECTING: "Live feed reconnecting",
  DISCONNECTED: "Live feed idle",
  SESSION_REQUIRED: "Live feed needs an Angel One session",
  ERROR: "Live feed stopped",
};
const PHASE_TEXT = { OPEN: "Market open", PRE_OPEN: "Pre-open", CLOSED: "Market closed" };

export function MarketStatusBar({ status, connection }) {
  if (!status) return <div className="pt-statusbar">Waiting for market status…</div>;
  const { feed, market, source } = status;
  const ours = connection === "open";
  return (
    <div className="pt-statusbar" role="status">
      <span className={"pt-dot " + (ours && feed.state === "CONNECTED" ? "pt-dot--ok" : "pt-dot--bad")} />
      <strong>{ours ? FEED_TEXT[feed.state] || feed.state : "Connection to the app server lost"}</strong>
      {feed.detail && ours ? <span className="pt-muted"> · {feed.detail}</span> : null}
      <span className="pt-sep">|</span>
      <span>
        NSE: {PHASE_TEXT[market.phase] || market.phase} ({market.reason})
        {!market.calendarLoaded ? <span className="pt-muted"> · holiday list not configured</span> : null}
      </span>
      <span className="pt-sep">|</span>
      <span className="pt-muted">Source: {source ? source.name : "—"} (personal use)</span>
    </div>
  );
}

export function Watchlist({ symbols, quotes, selected, onSelect, onAdd, onRemove, error }) {
  return (
    <section className="pt-card pt-watchlist">
      <header className="pt-card__head">
        <h2>Watchlist</h2>
      </header>
      <SymbolSearch onPick={onAdd} placeholder="Add NSE symbol…" />
      {error ? <p className="pt-error">{error}</p> : null}
      {symbols.length === 0 ? <p className="pt-muted">Add a stock to start streaming quotes.</p> : null}
      <ul className="pt-wl">
        {symbols.map((s) => {
          const q = quotes[s];
          const live = q && q.freshness && q.freshness.status;
          return (
            <li key={s} className={s === selected ? "is-selected" : ""}>
              <button type="button" className="pt-wl__main" onClick={() => onSelect(s)}>
                <span className="pt-wl__sym">{s}</span>
                <span className={"pt-wl__px " + (live === "LIVE" ? "" : "pt-dim")}>{q ? fmt.inr(q.lastPrice) : "—"}</span>
                <span className={"pt-wl__chg " + (q && q.change > 0 ? "up" : q && q.change < 0 ? "down" : "")}>{q ? fmt.pct(q.changePercent) : ""}</span>
                <FreshnessBadge quote={q} />
              </button>
              <button type="button" className="pt-icon-btn" aria-label={"Remove " + s} onClick={() => onRemove(s)}>
                ×
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function SymbolSearch({ onPick, placeholder }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [err, setErr] = useState("");
  const seq = useRef(0);
  useEffect(() => {
    const term = q.trim();
    if (term.length < 1) {
      setResults([]);
      return undefined;
    }
    const id = ++seq.current;
    const t = setTimeout(() => {
      api
        .search(term)
        .then((r) => id === seq.current && (setResults(r), setErr("")))
        .catch((e) => id === seq.current && setErr(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div className="pt-search">
      <input value={q} onChange={(e) => setQ(e.target.value.toUpperCase())} placeholder={placeholder} aria-label={placeholder} />
      {err ? <p className="pt-error">{err}</p> : null}
      {results.length > 0 ? (
        <ul className="pt-search__list">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(r.symbol);
                  setQ("");
                  setResults([]);
                }}
              >
                <strong>{r.symbol}</strong> <span className="pt-muted">{r.name} · NSE</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function QuotePanel({ symbol, quote }) {
  if (!symbol) return <section className="pt-card">Select a stock.</section>;
  const f = quote && quote.freshness ? quote.freshness.status : "NO_DATA";
  const notLive = f === "DISCONNECTED" || f === "NO_DATA";
  return (
    <section className="pt-card pt-quote">
      <header className="pt-card__head">
        <h2>
          {symbol} <span className="pt-muted">NSE · EQ</span>
        </h2>
        <FreshnessBadge quote={quote} />
      </header>
      {quote ? (
        <>
          <div className={"pt-quote__px " + (notLive ? "pt-dim" : "")}>
            {fmt.inr(quote.lastPrice)}
            <span className={"pt-quote__chg " + (quote.change > 0 ? "up" : quote.change < 0 ? "down" : "")}>
              {quote.change != null ? (quote.change > 0 ? "+" : "") + quote.change.toFixed(2) : "—"} ({fmt.pct(quote.changePercent)})
            </span>
          </div>
          {notLive ? <p className="pt-warn">Not live. This is the last value received at {fmt.time(quote.receivedAt)}; do not trade on it.</p> : null}
          <dl className="pt-kv">
            <dt>Open</dt>
            <dd>{fmt.inr(quote.open)}</dd>
            <dt>High</dt>
            <dd>{fmt.inr(quote.high)}</dd>
            <dt>Low</dt>
            <dd>{fmt.inr(quote.low)}</dd>
            <dt>Prev close</dt>
            <dd>{fmt.inr(quote.previousClose)}</dd>
            <dt>Volume</dt>
            <dd>{fmt.num(quote.volume)}</dd>
            <dt>Exchange time</dt>
            <dd>{fmt.time(quote.exchangeTime)}</dd>
            <dt>Received</dt>
            <dd>
              {fmt.time(quote.receivedAt)} ({quote.via === "stream" ? "stream" : "snapshot"})
            </dd>
            <dt>Source</dt>
            <dd>{quote.source ? quote.source.name : "—"}</dd>
          </dl>
        </>
      ) : (
        <p className="pt-muted">No quote received yet. Quotes appear only when the broker sends them.</p>
      )}
    </section>
  );
}

const RANGES = ["1D", "1W", "1M", "6M", "1Y", "5Y"];

export function PriceChart({ symbol, sessionReady }) {
  const [range, setRange] = useState("1M");
  const [series, setSeries] = useState(null);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!symbol || !sessionReady) return undefined;
    let active = true;
    setState("loading");
    setSeries(null);
    setError("");
    api
      .candles(symbol, range)
      .then((s) => active && (setSeries(s), setState("ready")))
      .catch((e) => active && (setError(e.message), setState("error")));
    return () => {
      active = false;
    };
  }, [symbol, range, sessionReady]);

  const intraday = range === "1D" || range === "1W";
  const data = series
    ? series.candles.map((c) => ({
        t: new Date(c.time).getTime(),
        close: c.close,
      }))
    : [];
  const tick = (t) =>
    new Date(t).toLocaleString("en-IN", intraday ? { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false } : { timeZone: "Asia/Kolkata", day: "2-digit", month: "short" });
  return (
    <section className="pt-card pt-chart">
      <header className="pt-card__head">
        <h2>Chart</h2>
        <div className="pt-seg">
          {RANGES.map((r) => (
            <button key={r} type="button" className={r === range ? "is-on" : ""} onClick={() => setRange(r)}>
              {r}
            </button>
          ))}
        </div>
      </header>
      {!sessionReady ? <p className="pt-muted">Connect your Angel One session to load historical candles.</p> : null}
      {state === "loading" ? <p className="pt-muted">Loading candles…</p> : null}
      {state === "error" ? <p className="pt-error">{error}</p> : null}
      {state === "ready" && data.length === 0 ? <p className="pt-muted">The broker returned no candles for this range.</p> : null}
      {state === "ready" && data.length > 0 ? (
        <>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={tick} minTickGap={40} tick={{ fontSize: 11 }} />
                <YAxis domain={["auto", "auto"]} width={64} tick={{ fontSize: 11 }} tickFormatter={(v) => v.toFixed(0)} />
                <Tooltip labelFormatter={(t) => fmt.dateTime(new Date(t).toISOString())} formatter={(v) => [fmt.inr(v), "Close"]} />
                <Line type="monotone" dataKey="close" stroke="var(--primary)" dot={false} strokeWidth={1.6} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="pt-muted pt-small">
            {series.interval} candles · {series.source.name} · fetched {fmt.time(series.receivedAt)}. Historical data, not live.
          </p>
        </>
      ) : null}
    </section>
  );
}
