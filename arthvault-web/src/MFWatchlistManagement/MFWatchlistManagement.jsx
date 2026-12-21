// MF Watchlist (rebuilt). Follow mutual fund schemes with their latest NAVs from AMFI.
// NAVs are published once a day, so every NAV is shown with its date, and returns are worked out
// only from NAVs that were actually published: a missing one shows "—", never an estimate.
import React, { useEffect, useMemo, useRef, useState } from "react";
import ServerRequest from "../exports/ServerRequest";
import { signed, tone, fmtDate } from "../exports/Format";
import { usePageData, PageTop } from "../components/AccountPages/PageKit";

const nav = (n) =>
  n === null || n === undefined ? "—" : `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
const pct = (n) => <span className={tone(n)}>{signed(n, "%")}</span>;
const describe = (s) => [s.plan, s.option].filter(Boolean).join(" · ");

async function send(method, url, data) {
  const res = await ServerRequest({ method, url, data });
  if (!res || res.error) throw new Error((res && res.message) || "Something went wrong");
  return res.data;
}

function Spark({ values, label }) {
  if (!values || values.length < 2) return <span className="db-sub">—</span>;
  const w = 96;
  const h = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => `${((i / (values.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - min) / span) * (h - 4)).toFixed(1)}`).join(" ");
  const up = values[values.length - 1] >= values[0];
  return (
    <svg className={`ap-spark ${up ? "up" : "down"}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// --- Search ------------------------------------------------------------------------------------

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Search({ onAdded, full }) {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("direct");
  const [state, setState] = useState({ loading: false, data: null, error: null });
  const [adding, setAdding] = useState(null);
  const [addError, setAddError] = useState(null);
  const term = useDebounced(q.trim(), 300);
  const seq = useRef(0);

  useEffect(() => {
    if (term.length < 3) {
      setState({ loading: false, data: null, error: null });
      return;
    }
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    ServerRequest({ method: "GET", url: "/account/mf-watchlist/search", params: { q: term, plan } }).then((res) => {
      if (id !== seq.current) return;
      if (!res || res.error) setState({ loading: false, data: null, error: (res && res.message) || "Search failed" });
      else setState({ loading: false, data: res.data, error: null });
    });
  }, [term, plan]);

  async function add(code) {
    setAdding(code);
    setAddError(null);
    try {
      const list = await send("POST", "/account/mf-watchlist", { code });
      onAdded(list);
      setState((s) => (s.data ? { ...s, data: { ...s.data, results: s.data.results.map((r) => (r.code === code ? { ...r, watching: true } : r)) } } : s));
    } catch (err) {
      setAddError(err.message);
    }
    setAdding(null);
  }

  const results = state.data ? state.data.results : [];
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Add a scheme</h2>
      </div>
      <div className="ap-filters">
        <input
          className="ap-input ap-input--grow"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by scheme, fund house, AMFI code or ISIN"
          aria-label="Search schemes"
        />
        <select className="ap-input" value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Plan">
          <option value="direct">Direct plans</option>
          <option value="regular">Regular plans</option>
          <option value="">All plans</option>
        </select>
      </div>
      {q.trim().length > 0 && q.trim().length < 3 && <p className="ap-help">Type at least 3 characters.</p>}
      {state.error && <p className="db-error">{state.error}</p>}
      {addError && <p className="db-error">{addError}</p>}
      {state.loading && !state.data && <p className="db-muted">Searching…</p>}
      {state.data && results.length === 0 && <p className="db-empty">No active scheme matches “{term}”.</p>}
      {results.length > 0 && (
        <ul className="ap-results">
          {results.map((r) => (
            <li key={r.code} className="ap-result">
              <div className="ap-result__main">
                <span className="db-sym">{r.name}</span>
                <span className="db-sub">
                  {[r.fundHouse, describe(r), r.category].filter(Boolean).join(" · ")}
                </span>
              </div>
              <div className="num">
                {nav(r.nav)}
                <span className="db-sub ap-block">{fmtDate(r.navDate)}</span>
              </div>
              {r.watching ? (
                <span className="db-sub ap-result__action">Added</span>
              ) : (
                <button type="button" className="db-btn ap-result__action" onClick={() => add(r.code)} disabled={adding !== null || full} aria-label={`Add ${r.name}`}>
                  {adding === r.code ? "Adding…" : "Add"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {state.data && state.data.more && <p className="ap-help">Showing the first {results.length}. Add more words to narrow it down.</p>}
    </section>
  );
}

// --- Watchlist ---------------------------------------------------------------------------------

const COLUMNS = [
  { key: "name", label: "Scheme" },
  { key: "nav", label: "NAV", num: true },
  { key: "changePct", label: "Day", num: true },
  { key: "1W", label: "1W", num: true, ret: true },
  { key: "1M", label: "1M", num: true, ret: true },
  { key: "3M", label: "3M", num: true, ret: true },
  { key: "1Y", label: "1Y", num: true, ret: true },
];

function Watchlist({ data, onChange }) {
  const [sort, setSort] = useState({ key: null, dir: 1 });
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState(null);

  const items = useMemo(() => {
    const list = data.items.filter((i) => !i.missing);
    if (!sort.key) return list;
    const val = (i) => (COLUMNS.find((c) => c.key === sort.key).ret ? i.returns[sort.key] : i[sort.key]);
    return [...list].sort((a, b) => {
      const av = val(a);
      const bv = val(b);
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      return (typeof av === "string" ? av.localeCompare(bv) : av - bv) * sort.dir;
    });
  }, [data, sort]);
  const missing = data.items.filter((i) => i.missing);

  const onSort = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : key === "name" ? 1 : -1 }));

  async function remove(code) {
    setRemoving(code);
    setError(null);
    try {
      onChange(await send("DELETE", `/account/mf-watchlist/${encodeURIComponent(code)}`));
    } catch (err) {
      setError(err.message);
    }
    setRemoving(null);
  }

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Your watchlist</h2>
        <span className="db-sub">
          {data.items.length} of {data.limits.items}
        </span>
      </div>
      {error && <p className="db-error">{error}</p>}
      {data.items.length === 0 ? (
        <p className="db-empty">No schemes yet. Search above to add one.</p>
      ) : (
        <div className="db-table-wrap">
          <table className="db-table">
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} className={c.num ? "num" : ""} aria-sort={sort.key === c.key ? (sort.dir > 0 ? "ascending" : "descending") : "none"}>
                    <button type="button" className="ap-sort-btn" onClick={() => onSort(c.key)}>
                      {c.label}
                      {sort.key === c.key ? (sort.dir > 0 ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
                <th>Last 3 months</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.code}>
                  <td className="ap-scheme">
                    <span className="db-sym">{i.name}</span>
                    <span className="db-sub ap-block">{[i.fundHouse, describe(i)].filter(Boolean).join(" · ")}</span>
                    {i.category && <span className="db-sub ap-block">{i.category}</span>}
                  </td>
                  <td className="num">
                    {nav(i.nav)}
                    <span className="db-sub ap-block">
                      {i.stale ? <span className="ap-badge ap-badge--bad">Not updated since {fmtDate(i.navDate)}</span> : fmtDate(i.navDate)}
                    </span>
                  </td>
                  <td className="num" title={i.previousDate ? `Compared with ${fmtDate(i.previousDate)}` : "No earlier NAV within 7 days"}>
                    {pct(i.changePct)}
                  </td>
                  {["1W", "1M", "3M", "1Y"].map((k) => (
                    <td key={k} className="num">
                      {pct(i.returns[k])}
                    </td>
                  ))}
                  <td>
                    <Spark values={i.spark} label={`NAV trend for ${i.name}`} />
                  </td>
                  <td className="num">
                    <button type="button" className="ap-link" onClick={() => remove(i.code)} disabled={removing !== null} aria-label={`Remove ${i.name}`}>
                      {removing === i.code ? "Removing…" : "Remove"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {missing.length > 0 && (
        <p className="ap-help">
          {missing.length} scheme{missing.length === 1 ? " is" : "s are"} no longer in AMFI's list (AMFI code {missing.map((m) => m.code).join(", ")}).{" "}
          {missing.map((m) => (
            <button key={m.code} type="button" className="ap-link" onClick={() => remove(m.code)} disabled={removing !== null}>
              Remove {m.code}
            </button>
          ))}
        </p>
      )}
      <p className="ap-help">
        Returns are point to point and not annualised, from AMFI NAVs on or just before each start date. “—” means no NAV was published close enough to
        that date. Past returns don't predict future returns.
      </p>
    </section>
  );
}

function MFWatchlistManagement() {
  const { loading, data, error, reload } = usePageData("/account/mf-watchlist");
  const [fresh, setFresh] = useState(null);
  useEffect(() => setFresh(null), [data]);
  const shown = fresh || data;

  return (
    <div className="db-page">
      <PageTop
        loading={loading}
        onRefresh={reload}
        note={
          shown && shown.marketDate
            ? `NAVs published by AMFI, latest for ${fmtDate(shown.marketDate)}. Funds publish one NAV a day, after the market closes.`
            : "NAVs published by AMFI once a day, after the market closes."
        }
      />
      {error && <p className="db-error">{error}</p>}
      {!shown && loading && <p className="db-muted">Loading your watchlist…</p>}
      {shown && !shown.marketDate && <p className="db-error">Mutual fund NAVs haven't been loaded yet, so prices and returns can't be shown.</p>}
      {shown && (
        <div className="ap-stack">
          <Search onAdded={setFresh} full={shown.items.length >= shown.limits.items} />
          <Watchlist data={shown} onChange={setFresh} />
        </div>
      )}
    </div>
  );
}

export default MFWatchlistManagement;
