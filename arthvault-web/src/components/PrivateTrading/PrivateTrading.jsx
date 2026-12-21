import React, { useCallback, useEffect, useState } from "react";
import "../../css/PrivateTrading.css";
import { api, watchlistApi, fmt } from "./api";
import useMarketStream from "./useMarketStream";
import { MarketStatusBar, Watchlist, QuotePanel, PriceChart } from "./MarketPanels";
import { OrderTicket, RealOrderReview, OrderHistory } from "./OrderPanels";

// Private, owner-only trading desk on the owner's own Angel One account.
// Live market data and order execution go through separate server-side providers.
function SessionPanel({ session, onChange }) {
  const [pin, setPin] = useState("");
  const [totp, setTotp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [check, setCheck] = useState(null);
  const connected = session && session.state === "CONNECTED";
  const run = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      onChange();
    }
  };
  const login = (e) => {
    e.preventDefault();
    const p = pin;
    const t = totp;
    setPin(""); // never keep the PIN or code in the page longer than the request
    setTotp("");
    run(() => api.login(p, t));
  };
  return (
    <section className="pt-card pt-session">
      <header className="pt-card__head">
        <h2>Angel One session</h2>
        <span className={"pt-badge " + (connected ? "pt-badge--live" : "pt-badge--down")}>{session ? session.state : "…"}</span>
      </header>
      {connected ? (
        <>
          <p>
            Account <strong>{session.account}</strong> · since {fmt.time(session.since)}
          </p>
          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn--ghost" disabled={busy} onClick={() => run(async () => setCheck(await api.account()))}>
              Verify account (read-only)
            </button>
            <button type="button" className="pt-btn pt-btn--ghost" disabled={busy} onClick={() => run(() => api.logout())}>
              Log out
            </button>
          </div>
          {check ? (
            <p className="pt-small">
              Angel One confirmed {check.account} at {fmt.time(check.verifiedAt)}.
            </p>
          ) : null}
        </>
      ) : (
        <form onSubmit={login} autoComplete="off">
          {session && session.detail ? <p className="pt-muted pt-small">{session.detail}</p> : null}
          <label className="pt-field">
            Angel One PIN
            <input type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} maxLength={8} required />
          </label>
          <label className="pt-field">
            Current TOTP code
            <input type="text" inputMode="numeric" autoComplete="one-time-code" value={totp} onChange={(e) => setTotp(e.target.value.replace(/\D/g, ""))} maxLength={6} required />
          </label>
          <button type="submit" className="pt-btn" disabled={busy || pin.length < 4 || totp.length !== 6}>
            {busy ? "Connecting…" : "Connect"}
          </button>
          <p className="pt-muted pt-small">Sent once to Angel One by the server. Not stored. The session lives in server memory until logout, expiry or restart.</p>
        </form>
      )}
      {error ? <p className="pt-error">{error}</p> : null}
    </section>
  );
}

export default function PrivateTrading() {
  const [caps, setCaps] = useState(null);
  const [capsError, setCapsError] = useState("");
  const [symbols, setSymbols] = useState([]);
  const [wlError, setWlError] = useState("");
  const [selected, setSelected] = useState(null);
  const [review, setReview] = useState(null);
  const [orders, setOrders] = useState(null);

  const loadCaps = useCallback(() => {
    api
      .capabilities()
      .then((c) => (setCaps(c), setCapsError("")))
      .catch((e) => setCapsError(e.message));
  }, []);
  const loadOrders = useCallback(() => {
    api.orders().then(setOrders).catch(() => {});
  }, []);

  useEffect(() => {
    loadCaps();
    loadOrders();
    watchlistApi
      .load()
      .then((list) => {
        setSymbols(list);
        setSelected((s) => s || list[0] || null);
      })
      .catch((e) => setWlError(e.message));
    const t = setInterval(loadCaps, 30000);
    return () => clearInterval(t);
  }, [loadCaps, loadOrders]);

  const streamSymbols = selected && !symbols.includes(selected) ? [...symbols, selected] : symbols;
  const { quotes, status, connection, notice } = useMarketStream(streamSymbols, !!caps);
  const sessionReady = !!(caps && caps.session && caps.session.state === "CONNECTED");

  // Reflect session changes reported by the stream (e.g. expiry) without waiting for polling.
  const feedState = status && status.feed && status.feed.state;
  useEffect(() => {
    if (feedState) loadCaps();
  }, [feedState, loadCaps]);

  const saveWatchlist = (next) => {
    setSymbols(next);
    watchlistApi.save(next).then(() => setWlError("")).catch((e) => setWlError(e.message));
  };

  if (capsError && !caps) {
    return (
      <main className="pt-page">
        <h1>Private trading desk</h1>
        <p className="pt-error">{capsError}</p>
        <p className="pt-muted">Available only to the configured owner, from this machine, while the private integration is enabled on the server.</p>
      </main>
    );
  }
  if (!caps) return <main className="pt-page">Loading…</main>;
  const live = caps.live;

  return (
    <main className="pt-page">
      <header className="pt-top">
        <div>
          <h1>Private trading desk</h1>
          <p className="pt-muted pt-small">Owner-only developer environment. Do not expose publicly. Market data: personal-use broker feed, not licensed for redistribution.</p>
        </div>
        <div className="pt-top__right">
          <span className={"pt-mode " + (live.enabled ? "pt-mode--live" : "pt-mode--ro")}>{live.enabled ? "LIVE ORDERS ENABLED" : "READ-ONLY"}</span>
          {live.enabled ? (
            <button
              type="button"
              className="pt-btn pt-btn--danger"
              onClick={async () => {
                if (!window.confirm("Disable live orders now? Re-enabling needs a server restart.")) return;
                try {
                  await api.disableLive();
                } finally {
                  loadCaps();
                }
              }}
            >
              Disable live orders now
            </button>
          ) : null}
        </div>
      </header>
      <MarketStatusBar status={status} connection={connection} />
      {notice ? <p className="pt-warn">Quote snapshot: {notice.message}</p> : null}
      <div className="pt-grid">
        <div className="pt-col">
          <SessionPanel session={caps.session} onChange={loadCaps} />
          <Watchlist
            symbols={symbols}
            quotes={quotes}
            selected={selected}
            onSelect={setSelected}
            onAdd={(s) => {
              if (!symbols.includes(s)) saveWatchlist([...symbols, s]);
              setSelected(s);
            }}
            onRemove={(s) => saveWatchlist(symbols.filter((x) => x !== s))}
            error={wlError}
          />
        </div>
        <div className="pt-col pt-col--wide">
          <QuotePanel symbol={selected} quote={selected ? quotes[selected] : null} />
          <PriceChart symbol={selected} sessionReady={sessionReady} />
        </div>
        <div className="pt-col">
          <OrderTicket symbol={selected} quote={selected ? quotes[selected] : null} live={live} sessionReady={sessionReady} blockedBy={orders && orders.blockedBy} onReview={setReview} />
        </div>
      </div>
      <OrderHistory data={orders} ackPhrase={caps.ackPhrase} onChanged={loadOrders} sessionReady={sessionReady} />
      {review ? (
        <RealOrderReview
          review={review}
          onClose={() => {
            setReview(null);
            loadOrders();
          }}
          onDone={loadOrders}
        />
      ) : null}
    </main>
  );
}
