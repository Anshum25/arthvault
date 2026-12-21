import React, { useEffect, useRef, useState } from "react";
import { api, fmt } from "./api";

const STATE_TEXT = {
  REVIEW: "Awaiting your confirmation",
  EXPIRED: "Review expired (not sent)",
  SUBMITTING: "Submitting / outcome being checked",
  PENDING: "Accepted by broker, open (not filled)",
  PARTIALLY_FILLED: "Partially filled",
  FILLED: "Filled (broker confirmed)",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  UNCONFIRMED: "UNCONFIRMED: check Angel One",
};
export function StateBadge({ state }) {
  return <span className={"pt-state pt-state--" + String(state).toLowerCase()}>{STATE_TEXT[state] || state}</span>;
}

export function OrderTicket({ symbol, quote, live, sessionReady, blockedBy, onReview }) {
  const [side, setSide] = useState("BUY");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setPrice("");
    setError("");
  }, [symbol]);

  if (!live || !live.enabled) {
    return (
      <section className="pt-card pt-ticket pt-ticket--off">
        <h2>Order ticket</h2>
        <p>
          <strong>Read-only mode.</strong>{" "}
          {live && live.killSwitch ? "Live orders were disabled from this screen. Restart the API server to re-enable." : "Live orders are not enabled on the server (ANGEL_SMARTAPI_ALLOW_ORDERS)."}
        </p>
      </section>
    );
  }
  const disabled = busy || !symbol || !sessionReady || !!blockedBy;
  const review = async (e) => {
    e.preventDefault();
    if (disabled) return;
    setBusy(true);
    setError("");
    try {
      onReview(await api.preview({ symbol, side, quantity: Number(quantity), price: price.trim() }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="pt-card pt-ticket">
      <header className="pt-card__head">
        <h2>Order ticket</h2>
        <span className="pt-muted pt-small">{live.scope}</span>
      </header>
      {!sessionReady ? <p className="pt-warn">Connect your Angel One session first.</p> : null}
      {blockedBy ? <p className="pt-warn">Order {blockedBy} is not settled. Resolve it in Order history before placing another.</p> : null}
      <form onSubmit={review}>
        <div className="pt-seg pt-seg--side" role="radiogroup" aria-label="Side">
          {["BUY", "SELL"].map((s) => (
            <button key={s} type="button" role="radio" aria-checked={side === s} className={(side === s ? "is-on " : "") + (s === "BUY" ? "buy" : "sell")} onClick={() => setSide(s)}>
              {s}
            </button>
          ))}
        </div>
        <label className="pt-field">
          Symbol
          <input value={symbol ? symbol + " (NSE)" : ""} readOnly />
        </label>
        <label className="pt-field">
          Quantity (max {live.maxQty})
          <input type="number" inputMode="numeric" min="1" step="1" max={live.maxQty} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
        </label>
        <label className="pt-field">
          Limit price (₹)
          <span className="pt-inline">
            <input type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 2500.10" required />
            {quote && quote.lastPrice ? (
              <button type="button" className="pt-link" onClick={() => setPrice(quote.lastPrice.toFixed(2))}>
                use last {fmt.inr(quote.lastPrice)}
              </button>
            ) : null}
          </span>
        </label>
        <p className="pt-muted pt-small">
          Delivery (CNC) · LIMIT · DAY. Max order value {fmt.inr(live.maxOrderValue)}. Nothing is sent until you confirm on the review screen.
        </p>
        {error ? <p className="pt-error">{error}</p> : null}
        <button type="submit" className="pt-btn" disabled={disabled}>
          {busy ? "Preparing review…" : "Review order"}
        </button>
      </form>
    </section>
  );
}

// Full-screen review in front of every submission. Requires typing the exact phrase.
export function RealOrderReview({ review, onClose, onDone }) {
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState("review"); // review | sending | done | unknown
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(Date.now());
  const sending = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.floor((Date.parse(review.reviewExpiresAt) - nowMs) / 1000));
  const expired = left <= 0;
  const ok = typed === review.confirmationPhrase && !expired;

  async function pollUnknown(id) {
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      try {
        const o = await api.order(id);
        setResult(o);
        if (!["SUBMITTING", "REVIEW"].includes(o.state)) return;
      } catch {}
    }
  }
  async function confirm() {
    if (!ok || sending.current) return; // double-tap guard (the server enforces it too)
    sending.current = true;
    setPhase("sending");
    setError("");
    try {
      const o = await api.confirm(review.id, { reviewHash: review.reviewHash, confirmation: typed });
      setResult(o);
      setPhase("done");
      onDone();
    } catch (err) {
      if (err.unknownOutcome || err.status === 504 || err.code === "INTERNAL") {
        setPhase("unknown");
        await pollUnknown(review.id);
        onDone();
      } else {
        setError(err.message);
        setPhase("review");
        sending.current = false;
      }
    }
  }

  const rows = [
    ["Account", review.account + " (Angel One)"],
    ["Symbol", review.symbol + (review.name && review.name !== review.symbol ? " · " + review.name : "")],
    ["Exchange", review.exchange + " · cash equity"],
    ["Side", review.side],
    ["Quantity", review.quantity + " shares"],
    ["Limit price", fmt.inr(Number(review.price))],
    ["Order value", fmt.inr(review.orderValue)],
    ["Product / type / validity", "Delivery (CNC) · LIMIT · DAY"],
    ["Estimated charges", review.charges ? fmt.inr(review.charges.total) + " (from Angel One)" : "Not provided by the broker"],
    ["Last traded price", fmt.inr(review.quote.lastPrice) + " at " + fmt.time(review.quote.exchangeTime || review.quote.receivedAt)],
  ];
  return (
    <div className="pt-modal" role="dialog" aria-modal="true" aria-labelledby="pt-real-title">
      <div className={"pt-modal__box pt-real pt-real--" + review.side.toLowerCase()}>
        <div className="pt-real__banner" id="pt-real-title">
          REAL ORDER · {review.side} · your Angel One account
        </div>
        {phase === "review" || phase === "sending" ? (
          <>
            <table className="pt-real__table">
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {review.charges && review.charges.breakup.length ? (
              <details className="pt-small">
                <summary>Charges breakup (broker estimate)</summary>
                <ul>
                  {review.charges.breakup.map((b) => (
                    <li key={b.name}>
                      {b.name}: {fmt.inr(b.amount)}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            {review.warnings.length ? (
              <ul className="pt-warnlist">
                {review.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : null}
            <p className="pt-small">
              This sends a real {review.side} order to Angel One. Money and holdings in your account will change if it executes. Reference {review.id}.
            </p>
            <label className="pt-field">
              Type <code>{review.confirmationPhrase}</code> to confirm
              <input value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase())} autoComplete="off" spellCheck="false" disabled={phase === "sending" || expired} autoFocus />
            </label>
            {error ? <p className="pt-error">{error}</p> : null}
            <div className="pt-actions">
              <button type="button" className="pt-btn pt-btn--ghost" onClick={onClose} disabled={phase === "sending"}>
                Cancel
              </button>
              <button type="button" className={"pt-btn pt-btn--danger"} onClick={confirm} disabled={!ok || phase === "sending"}>
                {phase === "sending" ? "Sending…" : expired ? "Review expired" : `Place real ${review.side} order (${left}s)`}
              </button>
            </div>
          </>
        ) : null}
        {phase === "done" && result ? (
          <div className="pt-result">
            <StateBadge state={result.state} />
            <p>
              {result.side} {result.quantity} {result.symbol} @ {fmt.inr(Number(result.price))}
              {result.brokerOrderId ? " · Broker order " + result.brokerOrderId : ""}
            </p>
            {result.brokerMessage ? <p className="pt-muted">{result.brokerMessage}</p> : null}
            {result.state === "PENDING" ? <p className="pt-small">Accepted means the order is with the broker. It is not filled until Angel One reports a fill.</p> : null}
            {result.state === "UNCONFIRMED" ? <p className="pt-warn">The outcome could not be confirmed. Do not place this again. Check Angel One, then reconcile it in Order history.</p> : null}
            <button type="button" className="pt-btn" onClick={onClose}>
              Close
            </button>
          </div>
        ) : null}
        {phase === "unknown" ? (
          <div className="pt-result">
            <p className="pt-warn">
              No clear response yet. The order may or may not have reached Angel One. Do not place it again. Checking the order record…
            </p>
            {result ? <StateBadge state={result.state} /> : null}
            <button type="button" className="pt-btn" onClick={onClose}>
              Close (keep checking in Order history)
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function OrderHistory({ data, ackPhrase, onChanged, sessionReady }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ackFor, setAckFor] = useState(null);
  const [ackText, setAckText] = useState("");
  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const orders = (data && data.orders) || [];
  return (
    <section className="pt-card pt-history">
      <header className="pt-card__head">
        <h2>Order history (this app)</h2>
        <button type="button" className="pt-btn pt-btn--ghost" disabled={busy || !sessionReady} onClick={() => run(api.refreshOrders)}>
          Refresh from Angel One
        </button>
      </header>
      {error ? <p className="pt-error">{error}</p> : null}
      {orders.length === 0 ? <p className="pt-muted">No orders yet.</p> : null}
      {orders.length > 0 ? (
        <div className="pt-tablewrap">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Created</th>
                <th>Order</th>
                <th>Status</th>
                <th>Filled</th>
                <th>Broker ID</th>
                <th>Checked</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className={o.needsAttention ? "pt-attn" : ""}>
                  <td>{fmt.dateTime(o.createdAt)}</td>
                  <td>
                    <strong className={o.side === "BUY" ? "up" : "down"}>{o.side}</strong> {o.quantity} {o.symbol} @ {fmt.inr(Number(o.price))}
                    <div className="pt-muted pt-small">ref {o.id}</div>
                  </td>
                  <td>
                    <StateBadge state={o.state} />
                    {o.brokerMessage ? <div className="pt-muted pt-small">{o.brokerMessage}</div> : null}
                  </td>
                  <td>
                    {o.filledQuantity != null ? o.filledQuantity + "/" + o.quantity : "—"}
                    {o.averagePrice ? <div className="pt-small">avg {fmt.inr(o.averagePrice)}</div> : null}
                  </td>
                  <td>{o.brokerOrderId || "—"}</td>
                  <td>{fmt.time(o.lastCheckedAt)}</td>
                  <td>
                    {o.state === "UNCONFIRMED" || o.state === "SUBMITTING" ? (
                      <button type="button" className="pt-link" disabled={busy || !sessionReady} onClick={() => run(() => api.reconcile(o.id))}>
                        Reconcile
                      </button>
                    ) : null}
                    {o.state === "UNCONFIRMED" && !o.acknowledgedAt ? (
                      <button type="button" className="pt-link" onClick={() => (setAckFor(o.id), setAckText(""))}>
                        I checked Angel One
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {ackFor ? (
        <div className="pt-ack">
          <p>
            Only do this after checking the Angel One app or website for order <strong>{ackFor}</strong>. It stays marked UNCONFIRMED and is never resent; acknowledging only allows new
            orders again.
          </p>
          <label className="pt-field">
            Type <code>{ackPhrase}</code>
            <input value={ackText} onChange={(e) => setAckText(e.target.value.toUpperCase())} autoComplete="off" />
          </label>
          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn--ghost" onClick={() => setAckFor(null)}>
              Cancel
            </button>
            <button type="button" className="pt-btn" disabled={busy || ackText !== ackPhrase} onClick={() => run(async () => (await api.acknowledge(ackFor, ackText), setAckFor(null)))}>
              Acknowledge
            </button>
          </div>
        </div>
      ) : null}
      <p className="pt-muted pt-small">Statuses come from Angel One's order records. Cancel or modify orders in the Angel One app; this screen cannot.</p>
    </section>
  );
}
