// Mutual funds (rebuilt). Reads GET /account/mf: holdings, SIPs and orders from ArthVault's own
// MF order book. Units and cost come from allotted orders only. A holding is valued only when a
// NAV is on file; that NAV has no recorded date, so it is labelled as such. View only.
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { inr, inrSigned, qty, tone, fmtDate } from "../../exports/Format";
import { usePageData, PageTop, Stat, StatusBadge, Tabs } from "../AccountPages/PageKit";

const TABS = [
  { key: "portfolio", label: "Holdings" },
  { key: "sip", label: "SIPs" },
  { key: "orders", label: "Orders" },
];

const schemeLabel = (x) => x.name || x.scheme || "Unknown scheme";

function Holdings({ holdings }) {
  if (holdings.items.length === 0) return <p className="db-empty">No allotted mutual fund units on record.</p>;
  return (
    <div className="db-table-wrap">
      <table className="db-table">
        <thead>
          <tr>
            <th>Scheme</th>
            <th className="num">Units</th>
            <th className="num">Avg cost NAV</th>
            <th className="num">Invested</th>
            <th className="num">NAV on file</th>
            <th className="num">Value</th>
            <th className="num">P&amp;L</th>
          </tr>
        </thead>
        <tbody>
          {holdings.items.map((h) => (
            <tr key={h.isin || h.scheme}>
              <td>
                <span className="db-sym">{schemeLabel(h)}</span>
                <span className="db-sub">
                  {h.name ? `${h.scheme} · ` : ""}
                  {h.folios.length ? `Folio ${h.folios.join(", ")}` : "No folio"}
                </span>
              </td>
              <td className="num">{qty(h.units)}</td>
              <td className="num">{inr(h.avgNav, 4)}</td>
              <td className="num">{inr(h.invested)}</td>
              <td className="num">
                {h.nav !== null ? (
                  inr(h.nav, 4)
                ) : (
                  <>
                    <span className="db-muted">Not loaded</span>
                    {h.lastTransactionNav !== null && (
                      <span className="db-sub">
                        Last order {inr(h.lastTransactionNav, 2)} · {fmtDate(h.lastTransactionAt)}
                      </span>
                    )}
                  </>
                )}
              </td>
              <td className="num">{inr(h.value)}</td>
              <td className={`num ${tone(h.pnl)}`}>{h.pnl !== null ? inrSigned(h.pnl) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sips({ sips }) {
  if (sips.length === 0) return <p className="db-empty">No SIP instalments on record.</p>;
  return (
    <div className="ap-sips">
      {sips.map((s) => (
        <div className="ap-sip" key={`${s.scheme}|${s.folio}`}>
          <span className="db-sym">{schemeLabel(s)}</span>
          <span className="db-muted">{s.folio ? `Folio ${s.folio}` : "No folio"}</span>
          <span className="ap-sip__amount">
            {inr(s.amount, 0)} <span className="db-muted">per instalment</span>
          </span>
          <span>
            {s.allotted} allotted{s.pending ? ` · ${s.pending} pending` : ""}
            {s.failed ? ` · ${s.failed} failed` : ""}
          </span>
          <span className="db-muted">
            Invested {inr(s.invested)} · since {fmtDate(s.firstAt)}
          </span>
          <span className="db-muted">Latest instalment {fmtDate(s.lastAt)}</span>
        </div>
      ))}
    </div>
  );
}

function Orders({ orders }) {
  if (orders.length === 0) return <p className="db-empty">No mutual fund orders yet.</p>;
  return (
    <div className="db-table-wrap">
      <table className="db-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Scheme</th>
            <th>Type</th>
            <th className="num">Amount</th>
            <th className="num">Units</th>
            <th className="num">NAV</th>
            <th className="num">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{fmtDate(o.at)}</td>
              <td>
                <span className="db-sym">{schemeLabel(o)}</span>
                <span className="db-sub">{o.ref || ""}</span>
              </td>
              <td>
                {o.transaction || "—"}
                {o.kind && <span className="db-sub">{o.kind}</span>}
              </td>
              <td className="num">{inr(o.amount)}</td>
              <td className="num">{o.units !== null ? qty(o.units) : "—"}</td>
              <td className="num">{o.nav !== null ? inr(o.nav, 4) : "—"}</td>
              <td className="num">
                <StatusBadge status={o.status} group={o.group} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MFManagement() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, data, error, reload } = usePageData("/account/mf");

  // The tab follows the URL (/account/mf/portfolio, /mf/sip, /mf/orders) so links keep working.
  const segment = location.pathname.split("/").filter(Boolean).pop();
  const tab = TABS.some((t) => t.key === segment) ? segment : "portfolio";
  const base = location.pathname.replace(/\/(portfolio|sip|orders)\/?$/, "").replace(/\/$/, "");

  const t = data ? data.holdings.totals : null;
  const activeSips = data ? data.sips.filter((s) => s.pending > 0 || s.allotted > 0).length : null;

  return (
    <div className="db-page">
      <PageTop loading={loading} onRefresh={reload} note="Mutual fund orders recorded in ArthVault. View only." />
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading mutual funds…</p>}

      {data && (
        <div className="ap-stack">
          <div className="db-cards">
            <Stat label="Invested" value={inr(t.invested)} note={`${t.count} scheme${t.count === 1 ? "" : "s"} at cost`} />
            <Stat
              label="Current value"
              value={inr(t.value)}
              note={t.count === 0 ? "No holdings" : t.valued === 0 ? "No NAV data loaded" : `${t.valued} of ${t.count} valued · NAV date not recorded`}
            />
            <Stat label="P&L" value={t.pnl !== null ? inrSigned(t.pnl) : "—"} valueClass={tone(t.pnl)} note={t.pnl !== null ? "On valued schemes" : "Needs NAV data"} />
            <Stat label="SIPs" value={activeSips} note={`${data.orders.length} order${data.orders.length === 1 ? "" : "s"} on record`} />
          </div>

          {t.count > 0 && t.valued < t.count && (
            <p className="db-note">
              Current NAVs aren't loaded for {t.valued === 0 ? "any scheme" : `${t.count - t.valued} scheme${t.count - t.valued === 1 ? "" : "s"}`}, so value and P&amp;L
              aren't shown for {t.valued === 0 ? "them" : "those"}. The last order's NAV is shown for reference only.
            </p>
          )}

          <Tabs label="Mutual fund view" value={tab} onChange={(k) => navigate(`${base}/${k}`)} tabs={TABS} />

          <section className="db-card">
            {tab === "portfolio" && <Holdings holdings={data.holdings} />}
            {tab === "sip" && <Sips sips={data.sips} />}
            {tab === "orders" && <Orders orders={data.orders} />}
          </section>
        </div>
      )}
    </div>
  );
}

export default MFManagement;
