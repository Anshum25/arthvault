// Account dashboard (rebuilt). Reads GET /dashboard, which serves only ArthVault's own records
// for the logged-in account. Prices are NSE closing prices shown with their date; anything the
// server could not load or price is shown as such, never as zero.
import React, { useCallback, useEffect, useState } from "react";
import ServerRequest from "../../exports/ServerRequest";
import "../../css/Dashboard.css";

const inr = (n, digits = 2) =>
  n === null || n === undefined
    ? "—"
    : `${Number(n) < 0 ? "-" : ""}₹${Math.abs(Number(n)).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
const qty = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString("en-IN", { maximumFractionDigits: 4 }));
const signed = (n, suffix = "") => (n === null || n === undefined ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(2)}${suffix}`);
const tone = (n) => (n > 0 ? "up" : n < 0 ? "down" : "");

// Accepts "2026-12-18", "18-DEC-2026" or an ISO timestamp; shows an Indian-format date.
function fmtDate(value, withTime = false) {
  if (!value) return "—";
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }
  const t = new Date(s);
  if (Number.isNaN(t.getTime())) return s;
  return t.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });
}

const PHASE = {
  OPEN: { label: "Market open", cls: "db-pill--open" },
  PRE_OPEN: { label: "Pre-open", cls: "db-pill--pre" },
  CLOSED: { label: "Market closed", cls: "db-pill--closed" },
};

function MarketPill({ market }) {
  if (!market) return null;
  const p = PHASE[market.phase] || PHASE.CLOSED;
  return (
    <span
      className={`db-pill ${p.cls}`}
      title={market.calendarLoaded ? market.reason : `${market.reason}. NSE holiday list not configured, so holidays may show as open.`}
    >
      NSE · {p.label}
    </span>
  );
}

function SectionError({ what }) {
  return <p className="db-error">Couldn't load {what}. Refresh to try again.</p>;
}

function SummaryCards({ holdings, cash }) {
  const t = holdings.ok ? holdings.data.totals : null;
  const cashValue = cash.ok ? (cash.data.managed ? cash.data.managed.cash : cash.data.ledger ? cash.data.ledger.balance : null) : null;
  const cashNote = !cash.ok
    ? "Couldn't load"
    : cash.data.managed
      ? `Managed account${cash.data.managed.asOf ? ` · ${fmtDate(cash.data.managed.asOf)}` : ""}`
      : cash.data.ledger
        ? "Cash ledger"
        : "No cash records";

  const valueNote = !t
    ? "Couldn't load"
    : t.count === 0
      ? "No holdings"
      : t.priced === 0
        ? "No closing prices loaded"
        : t.unpriced > 0
          ? `${t.priced} of ${t.count} holdings priced`
          : `At last close${t.priceDates.length ? ` · ${fmtDate(t.priceDates[t.priceDates.length - 1])}` : ""}`;

  return (
    <div className="db-cards">
      <div className="db-card db-stat">
        <span className="db-stat__label">Invested</span>
        <span className="db-stat__value">{t ? inr(t.invested) : "—"}</span>
        <span className="db-stat__note">{t ? `${t.count} holding${t.count === 1 ? "" : "s"} at cost` : "Couldn't load"}</span>
      </div>
      <div className="db-card db-stat">
        <span className="db-stat__label">Current value</span>
        <span className="db-stat__value">{t ? inr(t.value) : "—"}</span>
        <span className="db-stat__note">{valueNote}</span>
      </div>
      <div className="db-card db-stat">
        <span className="db-stat__label">Unrealised P&amp;L</span>
        <span className={`db-stat__value ${t ? tone(t.pnl) : ""}`}>
          {t && t.pnl !== null ? `${t.pnl > 0 ? "+" : ""}${inr(t.pnl)}` : "—"}
        </span>
        <span className="db-stat__note">
          {t && t.pnlPct !== null ? `${signed(t.pnlPct, "%")} on priced holdings` : t && t.count > 0 ? "Needs closing prices" : "—"}
        </span>
      </div>
      <div className="db-card db-stat">
        <span className="db-stat__label">Cash</span>
        <span className="db-stat__value">{inr(cashValue)}</span>
        <span className="db-stat__note">{cashNote}</span>
      </div>
    </div>
  );
}

function HoldingsCard({ holdings }) {
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Holdings</h2>
        {holdings.ok && holdings.data.items.length > 0 && <span className="db-muted">{holdings.data.items.length} stocks</span>}
      </div>
      {!holdings.ok ? (
        <SectionError what="holdings" />
      ) : holdings.data.items.length === 0 ? (
        <p className="db-empty">No holdings are recorded in ArthVault for this account.</p>
      ) : (
        <div className="db-table-wrap">
          <table className="db-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th className="num">Qty</th>
                <th className="num">Avg cost</th>
                <th className="num">Last close</th>
                <th className="num">Value</th>
                <th className="num">P&amp;L</th>
              </tr>
            </thead>
            <tbody>
              {holdings.data.items.map((h) => (
                <tr key={h.symbol}>
                  <td className="db-sym">{h.symbol}</td>
                  <td className="num">{qty(h.quantity)}</td>
                  <td className="num">{inr(h.avgCost)}</td>
                  <td className="num">
                    {h.close !== null ? (
                      <>
                        {inr(h.close)}
                        <span className="db-sub">{fmtDate(h.closeDate)}</span>
                      </>
                    ) : (
                      <span className="db-muted" title="No closing price in the latest bhav copy">Not priced</span>
                    )}
                  </td>
                  <td className="num">{inr(h.value)}</td>
                  <td className={`num ${tone(h.pnl)}`}>
                    {h.pnl !== null ? (
                      <>
                        {h.pnl > 0 ? "+" : ""}
                        {inr(h.pnl)}
                        <span className="db-sub">{signed(h.pnlPct, "%")}</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function WatchlistCard({ watchlist }) {
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Watchlist</h2>
        <span className="db-muted">Last close</span>
      </div>
      {!watchlist.ok ? (
        <SectionError what="the watchlist" />
      ) : watchlist.data.length === 0 ? (
        <p className="db-empty">Your watchlist is empty.</p>
      ) : (
        <ul className="db-list">
          {watchlist.data.map((w) => (
            <li key={w.symbol}>
              <span className="db-sym">{w.symbol}</span>
              {w.close !== null ? (
                <span className="num">
                  {inr(w.close)}
                  <span className="db-sub">{fmtDate(w.closeDate)}</span>
                </span>
              ) : (
                <span className="db-muted">Not priced</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const ACTIVITY_SOURCES = [
  ["stockOrders", "stock orders"],
  ["mfOrders", "mutual fund orders"],
  ["fundRequests", "fund requests"],
];

function ActivityCard({ activity }) {
  const failed = ACTIVITY_SOURCES.filter(([k]) => !activity[k].ok).map(([, label]) => label);
  const items = ACTIVITY_SOURCES.flatMap(([k]) => (activity[k].ok ? activity[k].data : []))
    .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")))
    .slice(0, 8);

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Recent activity</h2>
      </div>
      {failed.length > 0 && <SectionError what={failed.join(", ")} />}
      {items.length === 0 ? (
        failed.length < ACTIVITY_SOURCES.length && <p className="db-empty">No orders or fund requests yet.</p>
      ) : (
        <ul className="db-list db-activity">
          {items.map((a, i) => (
            <li key={`${a.kind}-${a.at}-${i}`}>
              <div>
                <span className="db-activity__title">{a.title}</span>
                <span className="db-sub">
                  {fmtDate(a.at, true)}
                  {a.detail ? ` · ${a.detail}` : ""}
                  {a.price !== undefined && a.price !== null ? ` @ ${inr(a.price)}` : ""}
                </span>
              </div>
              <div className="num">
                {a.amount !== null && <span>{inr(a.amount)}</span>}
                {a.status && <span className="db-status">{a.status}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Dashboard() {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await ServerRequest({ method: "GET", url: "/dashboard" });
    if (!res || res.error || !res.data) {
      setState((s) => ({ ...s, loading: false, error: (res && res.message) || "Couldn't load the dashboard" }));
    } else {
      setState({ loading: false, data: res.data, error: null });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { loading, data, error } = state;

  return (
    <div className="db-page">
      <div className="db-top">
        <div>
          {data && (
            <p className="db-muted">
              Account {data.accountCode} · Updated {fmtDate(data.generatedAt, true)}
            </p>
          )}
        </div>
        <div className="db-top__right">
          {data && <MarketPill market={data.market} />}
          <button type="button" className="db-btn" onClick={load} disabled={loading}>
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading your dashboard…</p>}

      {data && (
        <>
          <SummaryCards holdings={data.holdings} cash={data.cash} />
          {data.holdings.ok && data.holdings.data.totals.unpriced > 0 && data.holdings.data.totals.priced > 0 && (
            <p className="db-note">
              {data.holdings.data.totals.unpriced} holding{data.holdings.data.totals.unpriced === 1 ? " has" : "s have"} no closing price, so
              current value and P&amp;L cover only the {data.holdings.data.totals.priced} priced holding
              {data.holdings.data.totals.priced === 1 ? "" : "s"}.
            </p>
          )}
          <div className="db-grid">
            <HoldingsCard holdings={data.holdings} />
            <div className="db-col">
              <WatchlistCard watchlist={data.watchlist} />
              <ActivityCard activity={data.activity} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
