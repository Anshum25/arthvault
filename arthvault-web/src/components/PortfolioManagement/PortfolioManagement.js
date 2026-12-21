// Portfolio (rebuilt). Reads GET /account/portfolio: holdings from ArthVault's own records,
// valued at NSE closing prices with their date. Unpriced holdings are shown at cost and left out
// of value, P&L and allocation, never valued at cost.
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { inr, inrSigned, qty, signed, tone, fmtDate } from "../../exports/Format";
import { usePageData, PageTop, SectionError, Stat } from "../AccountPages/PageKit";

// Categorical colours that read on both the light and dark surfaces.
const SLICE_COLOURS = ["#6366F1", "#14B8A6", "#F59E0B", "#EC4899", "#0EA5E9", "#8B5CF6", "#84CC16", "#F97316"];
const MAX_SLICES = 7;

const COLUMNS = [
  { key: "symbol", label: "Symbol", num: false },
  { key: "quantity", label: "Qty", num: true },
  { key: "avgCost", label: "Avg cost", num: true },
  { key: "close", label: "Last close", num: true },
  { key: "invested", label: "Invested", num: true },
  { key: "value", label: "Value", num: true },
  { key: "pnl", label: "P&L", num: true },
  { key: "weight", label: "Weight", num: true },
];

function Allocation({ allocation }) {
  if (!allocation.ok) return <SectionError what="allocation" />;
  const { slices } = allocation.data;
  if (slices.length === 0) return <p className="db-empty">Allocation needs closing prices. Import an NSE bhavcopy to see it.</p>;

  const sorted = [...slices].sort((a, b) => b.weight - a.weight);
  // Group the smallest into "Other" only when that saves at least two slices.
  const shown = sorted.length > MAX_SLICES + 1 ? sorted.slice(0, MAX_SLICES) : sorted;
  const rest = sorted.slice(shown.length);
  if (rest.length) shown.push({ symbol: `Other (${rest.length})`, weight: Math.round(rest.reduce((a, s) => a + s.weight, 0) * 100) / 100 });

  return (
    <>
      <div className="ap-alloc" role="img" aria-label={shown.map((s) => `${s.symbol} ${s.weight}%`).join(", ")}>
        {shown.map((s, i) => (
          <span key={s.symbol} style={{ width: `${s.weight}%`, background: SLICE_COLOURS[i % SLICE_COLOURS.length] }} title={`${s.symbol} ${s.weight}%`} />
        ))}
      </div>
      <div className="ap-legend">
        {shown.map((s, i) => (
          <span key={s.symbol}>
            <i style={{ background: SLICE_COLOURS[i % SLICE_COLOURS.length] }} />
            {s.symbol} <span className="db-muted">{s.weight.toFixed(2)}%</span>
          </span>
        ))}
      </div>
    </>
  );
}

function HoldingDetail({ h, onOrders, historyLoaded }) {
  return (
    <div className="ap-detail__grid">
      <div>
        <span>Close date</span>
        <span>{h.close !== null ? fmtDate(h.closeDate) : "No closing price"}</span>
      </div>
      <div>
        <span>First bought</span>
        <span>{h.firstBought ? fmtDate(h.firstBought) : historyLoaded ? "No executed order on record" : "Order history didn't load"}</span>
      </div>
      <div>
        <span>Executed orders</span>
        <span>{h.orders === null ? "—" : h.orders}</span>
      </div>
      <div>
        <span>Return</span>
        <span className={tone(h.pnlPct)}>{signed(h.pnlPct, "%")}</span>
      </div>
      <div>
        <span>&nbsp;</span>
        <button type="button" className="ap-link" onClick={() => onOrders(h.symbol)}>
          View {h.symbol} orders →
        </button>
      </div>
    </div>
  );
}

function HoldingsTable({ holdings, historyLoaded }) {
  const navigate = useNavigate();
  const [sort, setSort] = useState({ key: "value", dir: -1 });
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(null);

  const items = useMemo(() => {
    const f = filter.trim().toUpperCase();
    const list = holdings.data.items.filter((h) => !f || h.symbol.includes(f));
    return [...list].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (av === null || av === undefined) return 1; // missing values last
      if (bv === null || bv === undefined) return -1;
      return (typeof av === "string" ? av.localeCompare(bv) : av - bv) * sort.dir;
    });
  }, [holdings, sort, filter]);

  const onSort = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : key === "symbol" ? 1 : -1 }));
  const goOrders = (symbol) => navigate(`/account/transaction?q=${encodeURIComponent(symbol)}`);

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Holdings</h2>
        <input className="ap-input" placeholder="Filter symbol" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter holdings by symbol" />
      </div>
      {items.length === 0 ? (
        <p className="db-empty">No holding matches “{filter}”.</p>
      ) : (
        <div className="db-table-wrap">
          <table className="db-table">
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th
                    key={c.key}
                    className={`ap-sort ${c.num ? "num" : ""}`}
                    onClick={() => onSort(c.key)}
                    aria-sort={sort.key === c.key ? (sort.dir > 0 ? "ascending" : "descending") : "none"}
                  >
                    {c.label}
                    {sort.key === c.key ? (sort.dir > 0 ? " ↑" : " ↓") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((h) => (
                <React.Fragment key={h.symbol}>
                  <tr className="ap-clickable" onClick={() => setOpen(open === h.symbol ? null : h.symbol)} aria-expanded={open === h.symbol}>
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
                        <span className="db-muted">Not priced</span>
                      )}
                    </td>
                    <td className="num">{inr(h.invested)}</td>
                    <td className="num">{inr(h.value)}</td>
                    <td className={`num ${tone(h.pnl)}`}>
                      {h.pnl !== null ? (
                        <>
                          {inrSigned(h.pnl)}
                          <span className="db-sub">{signed(h.pnlPct, "%")}</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="num">{h.weight !== null ? `${h.weight.toFixed(2)}%` : "—"}</td>
                  </tr>
                  {open === h.symbol && (
                    <tr className="ap-detail">
                      <td colSpan={COLUMNS.length}>
                        <HoldingDetail h={h} onOrders={goOrders} historyLoaded={historyLoaded} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function PortfolioManagement() {
  const { loading, data, error, reload } = usePageData("/account/portfolio");
  const h = data && data.holdings;
  const t = h && h.ok ? h.data.totals : null;
  const a = data && data.allocation.ok ? data.allocation.data : null;
  const lastDate = t && t.priceDates.length ? t.priceDates[t.priceDates.length - 1] : null;

  return (
    <div className="db-page">
      <PageTop loading={loading} onRefresh={reload} note={lastDate ? `Valued at NSE closing prices · ${fmtDate(lastDate)}` : null} />
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading your portfolio…</p>}

      {data && !h.ok && <SectionError what="holdings" />}
      {data && h.ok && h.data.items.length === 0 && (
        <section className="db-card">
          <p className="db-empty">No holdings are recorded in ArthVault for this account.</p>
        </section>
      )}

      {data && h.ok && h.data.items.length > 0 && (
        <div className="ap-stack">
          <div className="db-cards">
            <Stat label="Invested" value={inr(t.invested)} note={`${t.count} holding${t.count === 1 ? "" : "s"} at cost`} />
            <Stat
              label="Current value"
              value={inr(t.value)}
              note={t.priced === 0 ? "No closing prices loaded" : t.unpriced > 0 ? `${t.priced} of ${t.count} holdings priced` : "At last close"}
            />
            <Stat
              label="Unrealised P&L"
              value={t.pnl !== null ? inrSigned(t.pnl) : "—"}
              valueClass={tone(t.pnl)}
              note={t.pnlPct !== null ? `${signed(t.pnlPct, "%")} on priced holdings` : "Needs closing prices"}
            />
            <Stat
              label="Gainers / losers"
              value={a ? `${a.gainers} / ${a.losers}` : "—"}
              note={a && a.best ? `Best ${a.best.symbol} ${signed(a.best.pnlPct, "%")}${a.worst ? ` · Worst ${a.worst.symbol} ${signed(a.worst.pnlPct, "%")}` : ""}` : "Needs closing prices"}
            />
          </div>

          {t.unpriced > 0 && t.priced > 0 && (
            <p className="db-note">
              {t.unpriced} holding{t.unpriced === 1 ? " has" : "s have"} no closing price, so value, P&amp;L and allocation cover only the priced holdings.
            </p>
          )}

          <section className="db-card">
            <div className="db-card__head">
              <h2>Allocation</h2>
              <span className="db-muted">By value at last close</span>
            </div>
            <Allocation allocation={data.allocation} />
          </section>

          <HoldingsTable holdings={h} historyLoaded={data.orderHistoryLoaded} />
        </div>
      )}
    </div>
  );
}

export default PortfolioManagement;
