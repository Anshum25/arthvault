// Small shared pieces for the rebuilt account pages (Portfolio, Orders, Funds, Mutual Funds).
import React, { useCallback, useEffect, useRef, useState } from "react";
import ServerRequest from "../../exports/ServerRequest";
import "../../css/Dashboard.css";
import "../../css/AccountPages.css";

// Loads `url` (with optional query params) and reloads when they change. Never shows stale data
// as fresh: on error the message is shown and the last good data is kept only with that message.
export function usePageData(url, params) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const key = JSON.stringify(params || {});
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await ServerRequest({ method: "GET", url, params: JSON.parse(key) });
    if (id !== seq.current) return; // a newer request has started
    if (!res || res.error || !res.data) {
      setState((s) => ({ ...s, loading: false, error: (res && res.message) || "Couldn't load this page" }));
    } else {
      setState({ loading: false, data: res.data, error: null });
    }
  }, [url, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}

export function PageTop({ children, loading, onRefresh, note }) {
  return (
    <div className="db-top">
      <div>{note && <p className="db-muted">{note}</p>}</div>
      <div className="db-top__right">
        {children}
        {onRefresh && (
          <button type="button" className="db-btn" onClick={onRefresh} disabled={loading}>
            {loading ? "Loading…" : "Refresh"}
          </button>
        )}
      </div>
    </div>
  );
}

export function SectionError({ what }) {
  return <p className="db-error">Couldn't load {what}. Refresh to try again.</p>;
}

export function Stat({ label, value, note, valueClass = "" }) {
  return (
    <div className="db-card db-stat">
      <span className="db-stat__label">{label}</span>
      <span className={`db-stat__value ${valueClass}`}>{value}</span>
      {note !== undefined && <span className="db-stat__note">{note}</span>}
    </div>
  );
}

const BADGE_TONE = {
  COMPLETE: "ok",
  APPROVED: "ok",
  ALLOTTED: "ok",
  ANSWERED: "ok",
  OPEN: "info",
  PENDING: "info",
  REJECTED: "bad",
  FAILED: "bad",
  CANCELLED: "neutral",
  OTHER: "neutral",
};

// Shows the stored status text, coloured by its group.
export function StatusBadge({ status, group }) {
  return <span className={`ap-badge ap-badge--${BADGE_TONE[group] || "neutral"}`}>{status || "Unknown"}</span>;
}

export function SideBadge({ side }) {
  const s = String(side || "").toUpperCase();
  return <span className={`ap-side ${s === "SELL" ? "ap-side--sell" : "ap-side--buy"}`}>{s || "—"}</span>;
}

export function Tabs({ tabs, value, onChange, label }) {
  return (
    <div className="ap-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={value === t.key}
          className={`ap-tab ${value === t.key ? "ap-tab--active" : ""}`}
          onClick={() => onChange(t.key)}
        >
          {t.label}
          {t.count !== undefined && t.count !== null && <span className="ap-tab__count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
