// Reports (rebuilt). On-demand statements from ArthVault's own records, each downloadable as CSV:
// realised capital gains per financial year (FIFO), holdings at last close, orders for a date
// range, and fund requests. The original scheduled PDF/email reports were not recovered.
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { inr, inrSigned, qty, tone, fmtDate } from "../../exports/Format";
import { downloadCsv } from "../../exports/Csv";
import { usePageData, PageTop, SectionError, Stat, StatusBadge, SideBadge, Tabs } from "../AccountPages/PageKit";

const TABS = [
  { key: "gains", label: "Capital gains" },
  { key: "holdings", label: "Holdings" },
  { key: "orders", label: "Orders" },
  { key: "funds", label: "Funds" },
];

function DownloadButton({ onClick, disabled }) {
  return (
    <button type="button" className="db-btn" onClick={onClick} disabled={disabled}>
      Download CSV
    </button>
  );
}

const TERM_LABEL = { SHORT: "Short-term", LONG: "Long-term", UNKNOWN: "Cost unknown" };

// --- Capital gains -----------------------------------------------------------------------------

function GainsReport() {
  const [fy, setFy] = useState("");
  const { loading, data, error, reload } = usePageData("/account/reports/gains", fy ? { fy } : {});
  const t = data && data.totals;

  const download = () =>
    downloadCsv(`capital-gains-${data.fy}.csv`, data.sales, [
      { label: "Symbol", value: (s) => s.symbol },
      { label: "Quantity", value: (s) => s.quantity },
      { label: "Buy date", value: (s) => s.buyDay || "" },
      { label: "Buy price", value: (s) => s.buyPrice },
      { label: "Sell date", value: (s) => s.sellDay },
      { label: "Sell price", value: (s) => s.sellPrice },
      { label: "Sale value", value: (s) => s.proceeds },
      { label: "Cost", value: (s) => s.cost },
      { label: "Gain", value: (s) => s.gain },
      { label: "Term", value: (s) => TERM_LABEL[s.term] },
    ]);

  return (
    <div className="ap-stack">
      <div className="ap-row">
        <label className="ap-field">
          Financial year
          <select className="ap-input" value={fy || (data ? data.fy : "")} onChange={(e) => setFy(e.target.value)} disabled={!data}>
            {(data ? data.years : []).map((y) => (
              <option key={y} value={y}>
                FY {y}
                {data && y === data.currentFy ? " (current)" : ""}
              </option>
            ))}
          </select>
        </label>
        <span className="ap-spacer" />
        <button type="button" className="db-btn" onClick={reload} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <DownloadButton onClick={download} disabled={!data || data.sales.length === 0} />
      </div>
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Working out gains…</p>}
      {data && (
        <>
          <div className="db-cards">
            <Stat label="Short-term gains" value={inrSigned(t.shortTerm)} valueClass={tone(t.shortTerm)} note="Held 12 months or less" />
            <Stat label="Long-term gains" value={inrSigned(t.longTerm)} valueClass={tone(t.longTerm)} note="Held more than 12 months" />
            <Stat label="Sale value" value={inr(t.proceeds)} note={`${data.sales.length} matched lot${data.sales.length === 1 ? "" : "s"}`} />
            <Stat label="Charges in the year" value={inr(data.chargesInYear)} note="All executed orders; not deducted above" />
          </div>
          {t.costUnknownQuantity > 0 && (
            <p className="db-note">
              {qty(t.costUnknownQuantity)} sold share{t.costUnknownQuantity === 1 ? " has" : "s have"} no earlier buy on record (sale value {inr(t.costUnknownProceeds)}), so
              {t.costUnknownQuantity === 1 ? " its" : " their"} gain can't be worked out and is left out of the totals.
            </p>
          )}
          {data.skippedOrders > 0 && (
            <p className="db-note">
              {data.skippedOrders} executed order{data.skippedOrders === 1 ? " was" : "s were"} skipped because the price, quantity, side or date is missing.
            </p>
          )}
          <section className="db-card">
            {data.sales.length === 0 ? (
              <p className="db-empty">No shares were sold in FY {data.fy}, so there are no realised gains.</p>
            ) : (
              <div className="db-table-wrap">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th className="num">Qty</th>
                      <th>Bought</th>
                      <th>Sold</th>
                      <th className="num">Sale value</th>
                      <th className="num">Cost</th>
                      <th className="num">Gain</th>
                      <th>Term</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.sales.map((s, i) => (
                      <tr key={`${s.symbol}-${s.sellDay}-${i}`}>
                        <td className="db-sym">{s.symbol}</td>
                        <td className="num">{qty(s.quantity)}</td>
                        <td>
                          {s.buyDay ? fmtDate(s.buyDay) : "Not on record"}
                          {s.buyPrice !== null && <span className="db-sub">@ {inr(s.buyPrice)}</span>}
                        </td>
                        <td>
                          {fmtDate(s.sellDay)}
                          <span className="db-sub">@ {inr(s.sellPrice)}</span>
                        </td>
                        <td className="num">{inr(s.proceeds)}</td>
                        <td className="num">{inr(s.cost)}</td>
                        <td className={`num ${tone(s.gain)}`}>{s.gain !== null ? inrSigned(s.gain) : "—"}</td>
                        <td>{TERM_LABEL[s.term]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <p className="ap-help">
            Matched first-in, first-out from executed orders in ArthVault, on trade value. This is a record of gains, not a tax calculation; check it with your
            broker's tax statement before filing.
          </p>
        </>
      )}
    </div>
  );
}

// --- Holdings ----------------------------------------------------------------------------------

function HoldingsReport() {
  const { loading, data, error, reload } = usePageData("/account/portfolio");
  const h = data && data.holdings;
  const t = h && h.ok ? h.data.totals : null;
  const lastDate = t && t.priceDates.length ? t.priceDates[t.priceDates.length - 1] : null;

  const download = () =>
    downloadCsv(`holdings-${lastDate || "unpriced"}.csv`, h.data.items, [
      { label: "Symbol", value: (i) => i.symbol },
      { label: "Quantity", value: (i) => i.quantity },
      { label: "Average cost", value: (i) => i.avgCost },
      { label: "Invested", value: (i) => i.invested },
      { label: "Close", value: (i) => i.close },
      { label: "Close date", value: (i) => i.closeDate || "" },
      { label: "Value", value: (i) => i.value },
      { label: "P&L", value: (i) => i.pnl },
      { label: "P&L %", value: (i) => i.pnlPct },
    ]);

  return (
    <div className="ap-stack">
      <div className="ap-row">
        <span className="db-muted">{lastDate ? `Valued at NSE closing prices · ${fmtDate(lastDate)}` : "Holdings recorded in ArthVault"}</span>
        <span className="ap-spacer" />
        <button type="button" className="db-btn" onClick={reload} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <DownloadButton onClick={download} disabled={!t || h.data.items.length === 0} />
      </div>
      {error && <p className="db-error">{error}</p>}
      {data && !h.ok && <SectionError what="holdings" />}
      {t && (
        <section className="db-card">
          {h.data.items.length === 0 ? (
            <p className="db-empty">No holdings are recorded for this account.</p>
          ) : (
            <div className="db-table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th className="num">Qty</th>
                    <th className="num">Avg cost</th>
                    <th className="num">Invested</th>
                    <th className="num">Close</th>
                    <th className="num">Value</th>
                    <th className="num">P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  {h.data.items.map((i) => (
                    <tr key={i.symbol}>
                      <td className="db-sym">{i.symbol}</td>
                      <td className="num">{qty(i.quantity)}</td>
                      <td className="num">{inr(i.avgCost)}</td>
                      <td className="num">{inr(i.invested)}</td>
                      <td className="num">{i.close !== null ? inr(i.close) : <span className="db-muted">Not priced</span>}</td>
                      <td className="num">{inr(i.value)}</td>
                      <td className={`num ${tone(i.pnl)}`}>{i.pnl !== null ? inrSigned(i.pnl) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <th />
                    <th />
                    <th className="num">{inr(t.invested)}</th>
                    <th />
                    <th className="num">{inr(t.value)}</th>
                    <th className={`num ${tone(t.pnl)}`}>{t.pnl !== null ? inrSigned(t.pnl) : "—"}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

// --- Orders ------------------------------------------------------------------------------------

function OrdersReport() {
  const [range, setRange] = useState({ from: "", to: "" });
  const params = { status: "ALL", ...(range.from ? { from: range.from } : {}), ...(range.to ? { to: range.to } : {}) };
  const { loading, data, error, reload } = usePageData("/account/orders", params);

  const download = () =>
    downloadCsv(`orders${range.from ? `-from-${range.from}` : ""}${range.to ? `-to-${range.to}` : ""}.csv`, data.items, [
      { label: "Placed", value: (o) => o.at || "" },
      { label: "Trade date", value: (o) => o.tradeDate || "" },
      { label: "Order ref", value: (o) => o.ref || o.id },
      { label: "Symbol", value: (o) => o.symbol },
      { label: "Side", value: (o) => o.side },
      { label: "Quantity", value: (o) => o.quantity },
      { label: "Type", value: (o) => o.type },
      { label: "Limit price", value: (o) => o.limitPrice },
      { label: "Executed price", value: (o) => o.executedPrice },
      { label: "Value", value: (o) => o.value },
      { label: "Charges", value: (o) => (o.charges ? o.charges.total : null) },
      { label: "Status", value: (o) => o.status },
    ]);

  return (
    <div className="ap-stack">
      <div className="ap-row">
        <label className="ap-field">
          From
          <input className="ap-input" type="date" value={range.from} max={range.to || undefined} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} />
        </label>
        <label className="ap-field">
          To
          <input className="ap-input" type="date" value={range.to} min={range.from || undefined} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} />
        </label>
        <span className="ap-spacer" />
        <button type="button" className="db-btn" onClick={reload} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <DownloadButton onClick={download} disabled={!data || data.items.length === 0} />
      </div>
      {error && <p className="db-error">{error}</p>}
      {data && (
        <>
          <div className="ap-totals">
            <span>
              Orders<strong>{data.counts.ALL}</strong>
            </span>
            <span>
              Executed<strong>{data.counts.COMPLETE}</strong>
            </span>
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
          <section className="db-card">
            {data.items.length === 0 ? (
              <p className="db-empty">No orders in this period.</p>
            ) : (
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
                      <tr key={o.id}>
                        <td>{fmtDate(o.at)}</td>
                        <td className="db-sym">{o.symbol}</td>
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.truncated && <p className="db-note">Only the latest 1,000 orders are included. Narrow the dates for a complete statement.</p>}
          </section>
        </>
      )}
    </div>
  );
}

// --- Funds -------------------------------------------------------------------------------------

function FundsReport() {
  const { loading, data, error, reload } = usePageData("/account/funds");
  const requests = data && data.requests;

  const download = () =>
    downloadCsv("fund-requests.csv", requests.data, [
      { label: "Date", value: (r) => r.at || "" },
      { label: "Type", value: (r) => (r.type === "PAYOUT" ? "Withdrawal" : "Add funds") },
      { label: "Amount", value: (r) => r.amount },
      { label: "UTR", value: (r) => r.utr || "" },
      { label: "Bank account", value: (r) => r.bankAccount || "" },
      { label: "Status", value: (r) => r.status },
    ]);

  const sum = (type, group) =>
    requests && requests.ok ? requests.data.filter((r) => r.type === type && r.group === group).reduce((a, r) => a + (r.amount || 0), 0) : null;

  return (
    <div className="ap-stack">
      <div className="ap-row">
        <span className="db-muted">Add-funds and withdrawal requests</span>
        <span className="ap-spacer" />
        <button type="button" className="db-btn" onClick={reload} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <DownloadButton onClick={download} disabled={!requests || !requests.ok || requests.data.length === 0} />
      </div>
      {error && <p className="db-error">{error}</p>}
      {data && !requests.ok && <SectionError what="fund requests" />}
      {requests && requests.ok && (
        <>
          <div className="db-cards">
            <Stat label="Added (approved)" value={inr(sum("PAYIN", "APPROVED"))} />
            <Stat label="Withdrawn (approved)" value={inr(sum("PAYOUT", "APPROVED"))} />
            <Stat label="Pending" value={inr(sum("PAYIN", "PENDING") + sum("PAYOUT", "PENDING"))} note="Add funds and withdrawals" />
          </div>
          <section className="db-card">
            {requests.data.length === 0 ? (
              <p className="db-empty">No fund requests yet.</p>
            ) : (
              <div className="db-table-wrap">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Reference</th>
                      <th className="num">Amount</th>
                      <th className="num">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.data.map((r) => (
                      <tr key={r.id}>
                        <td>{fmtDate(r.at, true)}</td>
                        <td>{r.type === "PAYOUT" ? "Withdrawal" : "Add funds"}</td>
                        <td>{r.utr || "—"}</td>
                        <td className="num">{inr(r.amount)}</td>
                        <td className="num">
                          <StatusBadge status={r.status} group={r.group} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function ReportManagement() {
  const location = useLocation();
  const navigate = useNavigate();
  const segment = location.pathname.split("/").filter(Boolean).pop();
  const tab = TABS.some((t) => t.key === segment) ? segment : "gains";
  const base = location.pathname.replace(/\/(gains|holdings|orders|funds)\/?$/, "").replace(/\/$/, "");

  return (
    <div className="db-page">
      <PageTop note="Statements from your ArthVault records. Download any of them as a CSV file." />
      <div className="ap-stack">
        <Tabs label="Report" value={tab} onChange={(k) => navigate(`${base}/${k}`)} tabs={TABS} />
        {tab === "gains" && <GainsReport />}
        {tab === "holdings" && <HoldingsReport />}
        {tab === "orders" && <OrdersReport />}
        {tab === "funds" && <FundsReport />}
      </div>
    </div>
  );
}

export default ReportManagement;
