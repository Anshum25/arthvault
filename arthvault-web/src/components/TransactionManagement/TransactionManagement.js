// Orders & transactions (rebuilt). Reads GET /account/orders: the stock order book from
// ArthVault's own records. View only; this page never places, changes or cancels an order.
// An order shows an executed price only when its stored status says it executed.
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { inr, qty, fmtDate } from "../../exports/Format";
import { usePageData, PageTop, StatusBadge, SideBadge, Tabs } from "../AccountPages/PageKit";

const STATUS_TABS = [
  ["ALL", "All"],
  ["COMPLETE", "Executed"],
  ["OPEN", "Open"],
  ["REJECTED", "Rejected"],
  ["CANCELLED", "Cancelled"],
];

const CHARGE_LABELS = [
  ["brokerage", "Brokerage"],
  ["exchange", "Exchange charges"],
  ["stt", "STT"],
  ["stampDuty", "Stamp duty"],
  ["sebi", "SEBI fees"],
  ["gst", "GST"],
];

function OrderDetail({ o }) {
  return (
    <div className="ap-detail__grid">
      <div>
        <span>Order ref</span>
        <span>{o.ref || o.id}</span>
      </div>
      <div>
        <span>Placed</span>
        <span>{fmtDate(o.at, true)}</span>
      </div>
      <div>
        <span>Trade date</span>
        <span>{o.tradeDate ? fmtDate(o.tradeDate) : "—"}</span>
      </div>
      <div>
        <span>Product · type</span>
        <span>{[o.product, o.type].filter(Boolean).join(" · ") || "—"}</span>
      </div>
      <div>
        <span>Limit price</span>
        <span>{inr(o.limitPrice)}</span>
      </div>
      {o.triggerPrice !== null && (
        <div>
          <span>Trigger price</span>
          <span>{inr(o.triggerPrice)}</span>
        </div>
      )}
      <div>
        <span>Executed price</span>
        <span>{o.executedPrice !== null ? inr(o.executedPrice) : "Not executed"}</span>
      </div>
      {o.exchangeRef && (
        <div>
          <span>Exchange ref</span>
          <span>{o.exchangeRef}</span>
        </div>
      )}
      {o.charges ? (
        <>
          {CHARGE_LABELS.filter(([k]) => o.charges[k] !== null).map(([k, label]) => (
            <div key={k}>
              <span>{label}</span>
              <span>{inr(o.charges[k])}</span>
            </div>
          ))}
          <div>
            <span>Total charges</span>
            <span>{inr(o.charges.total)}</span>
          </div>
        </>
      ) : (
        <div>
          <span>Charges</span>
          <span className="db-muted">None recorded</span>
        </div>
      )}
      {o.net !== null && (
        <div>
          <span>Net amount</span>
          <span>{inr(o.net)}</span>
        </div>
      )}
    </div>
  );
}

function TransactionManagement() {
  const [params, setParams] = useSearchParams();
  const status = (params.get("status") || "ALL").toUpperCase();
  const q = params.get("q") || "";
  const from = params.get("from") || "";
  const to = params.get("to") || "";

  // The search box updates the URL after a short pause, not on every key press.
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search === q) return undefined;
    const t = setTimeout(() => update({ q: search }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const [open, setOpen] = useState(null);
  const { loading, data, error, reload } = usePageData("/account/orders", { status, q, from, to });

  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v && !(k === "status" && v === "ALL")) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  }

  const filtered = Boolean(q || from || to);
  const counts = data ? data.counts : null;

  return (
    <div className="db-page">
      <PageTop loading={loading} onRefresh={reload} note="Stock orders recorded in ArthVault. This page only shows orders; it can't place or change them." />
      {error && <p className="db-error">{error}</p>}

      <div className="ap-stack">
        <section className="db-card">
          <div className="ap-filters">
            <label className="ap-field">
              Search
              <input className="ap-input ap-input--wide" placeholder="Symbol or company" value={search} onChange={(e) => setSearch(e.target.value)} />
            </label>
            <label className="ap-field">
              From
              <input className="ap-input" type="date" value={from} max={to || undefined} onChange={(e) => update({ from: e.target.value })} />
            </label>
            <label className="ap-field">
              To
              <input className="ap-input" type="date" value={to} min={from || undefined} onChange={(e) => update({ to: e.target.value })} />
            </label>
            {filtered && (
              <button type="button" className="ap-link" onClick={() => update({ q: "", from: "", to: "" })}>
                Clear filters
              </button>
            )}
          </div>
        </section>

        <div className="ap-row">
          <Tabs
            label="Order status"
            value={status}
            onChange={(s) => update({ status: s })}
            tabs={STATUS_TABS.map(([key, label]) => ({ key, label, count: counts ? counts[key] : null }))}
          />
          <span className="ap-spacer" />
          {data && (
            <div className="ap-totals">
              <span>
                Bought<strong>{inr(data.totals.bought)}</strong>
              </span>
              <span>
                Sold<strong>{inr(data.totals.sold)}</strong>
              </span>
              <span>
                Charges<strong>{inr(data.totals.charges)}</strong>
              </span>
            </div>
          )}
        </div>

        <section className="db-card">
          {!data && loading && <p className="db-muted">Loading orders…</p>}
          {data && data.items.length === 0 && (
            <p className="db-empty">{filtered || status !== "ALL" ? "No orders match these filters." : "No stock orders yet."}</p>
          )}
          {data && data.items.length > 0 && (
            <div className="db-table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Stock</th>
                    <th>Side</th>
                    <th className="num">Qty</th>
                    <th className="num">Price</th>
                    <th className="num">Value</th>
                    <th className="num">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((o) => (
                    <React.Fragment key={o.id}>
                      <tr className="ap-clickable" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                        <td>
                          {fmtDate(o.at)}
                          <span className="db-sub">{fmtDate(o.at, true).split(", ").slice(-1)[0]}</span>
                        </td>
                        <td>
                          <span className="db-sym">{o.symbol || "—"}</span>
                          {o.name && <span className="db-sub">{o.name}</span>}
                        </td>
                        <td>
                          <SideBadge side={o.side} />
                        </td>
                        <td className="num">{qty(o.quantity)}</td>
                        <td className="num">
                          {o.executedPrice !== null ? inr(o.executedPrice) : inr(o.limitPrice)}
                          <span className="db-sub">{o.executedPrice !== null ? "Executed" : o.type || "Limit"}</span>
                        </td>
                        <td className="num">{inr(o.value)}</td>
                        <td className="num">
                          <StatusBadge status={o.status} group={o.group} />
                        </td>
                      </tr>
                      {open === o.id && (
                        <tr className="ap-detail">
                          <td colSpan={7}>
                            <OrderDetail o={o} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data && data.truncated && <p className="db-note">Showing the latest 1,000 orders. Narrow the dates to see older ones.</p>}
        </section>
      </div>
    </div>
  );
}

export default TransactionManagement;
