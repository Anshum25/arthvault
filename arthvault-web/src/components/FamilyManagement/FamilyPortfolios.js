// Family portfolios (rebuilt). Group family members' accounts to see their holdings together.
// A member is added only after they share a one-time code sent to their own registered email;
// the code is never shown here. Members can leave any family portfolio that includes them.
// Holdings are read-only and valued at NSE closing prices, like the Portfolio page.
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import { inr, inrSigned, qty, tone, fmtDate } from "../../exports/Format";
import { usePageData, PageTop, Stat } from "../AccountPages/PageKit";

async function send(method, url, data) {
  const res = await ServerRequest({ method, url, data });
  if (!res || res.error) throw new Error((res && res.message) || "Something went wrong");
  return res.data;
}

// --- Create ------------------------------------------------------------------------------------

function NewPortfolio({ onCreated }) {
  const [name, setName] = useState("");
  const [includeSelf, setIncludeSelf] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const p = await send("POST", "/account/family", { name, includeSelf });
      setName("");
      onCreated(p.id);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form className="ap-form" onSubmit={submit}>
      <label className="ap-field">
        New family portfolio
        <input className="ap-input" placeholder="e.g. Sharma family" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="ap-check">
        <input type="checkbox" checked={includeSelf} onChange={(e) => setIncludeSelf(e.target.checked)} /> Include my own account
      </label>
      <button type="submit" className="ap-btn-primary" disabled={busy || name.trim().length < 2}>
        {busy ? "Creating…" : "Create"}
      </button>
      {error && <p className="db-error">{error}</p>}
    </form>
  );
}

// --- Add member --------------------------------------------------------------------------------

function AddMember({ portfolio, onAdded }) {
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [invite, setInvite] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setInvite(null);
    setCode("");
    setMessage(null);
  }, [portfolio.id]);

  async function sendCode(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      setInvite(await send("POST", `/account/family/${portfolio.id}/invite`, { email, pan }));
      setCode("");
    } catch (err) {
      setMessage({ error: true, text: err.message });
    }
    setBusy(false);
  }

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const r = await send("POST", `/account/family/${portfolio.id}/verify`, { inviteId: invite.inviteId, code });
      setMessage({ error: false, text: r.added ? `${invite.memberName || "The member"} was added.` : "They're already a member." });
      setInvite(null);
      setEmail("");
      setPan("");
      onAdded();
    } catch (err) {
      setMessage({ error: true, text: err.message });
      if (/no longer active|expired|Too many/.test(err.message)) setInvite(null);
    }
    setBusy(false);
  }

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Add a member</h2>
      </div>
      {!invite ? (
        <form className="ap-form" onSubmit={sendCode}>
          <p className="ap-help">
            Enter the email and PAN registered on their ArthVault account. We send them a code; they share it with you only if they agree to let you see their
            holdings.
          </p>
          <label className="ap-field">
            Their email
            <input className="ap-input" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="ap-field">
            Their PAN
            <input className="ap-input" autoComplete="off" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} />
          </label>
          <button type="submit" className="ap-btn-primary" disabled={busy || !email.trim() || pan.trim().length !== 10}>
            {busy ? "Sending…" : "Send code"}
          </button>
        </form>
      ) : (
        <form className="ap-form" onSubmit={verify}>
          <p className="ap-help">
            A code was sent to {invite.memberName || "the member"} at {invite.sentTo}. It expires in {invite.expiresInMinutes} minutes. Ask them for it.
          </p>
          <label className="ap-field">
            Code from {invite.memberName || "the member"}
            <input className="ap-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </label>
          <div className="ap-row">
            <button type="submit" className="ap-btn-primary" disabled={busy || code.length !== 6}>
              {busy ? "Checking…" : "Add member"}
            </button>
            <button type="button" className="db-btn" onClick={() => setInvite(null)} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {message && <p className={message.error ? "db-error" : "ap-success"}>{message.text}</p>}
    </section>
  );
}

// --- Selected portfolio ------------------------------------------------------------------------

function Confirm({ text, confirmLabel, onConfirm, onCancel, busy }) {
  return (
    <div className="ap-confirm">
      <p>{text}</p>
      <div className="ap-row">
        <button type="button" className="ap-btn-danger" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </button>
        <button type="button" className="db-btn" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function PortfolioView({ id, onChanged, onDeleted }) {
  const { loading, data, error, reload } = usePageData(`/account/family/${id}`);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState(null); // { kind: "delete" } | { kind: "remove", member }
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);

  async function act(fn) {
    setBusy(true);
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(err.message);
    }
    setBusy(false);
  }

  const refreshAll = () => {
    reload();
    onChanged();
  };

  if (error) return <p className="db-error">{error}</p>;
  if (!data) return <p className="db-muted">{loading ? "Loading…" : ""}</p>;
  const t = data.totals;
  const lastDate = t.priceDates.length ? t.priceDates[t.priceDates.length - 1] : null;

  return (
    <div className="ap-stack">
      <section className="db-card">
        <div className="db-card__head">
          {editing ? (
            <form
              className="ap-row"
              onSubmit={(e) => {
                e.preventDefault();
                act(async () => {
                  await send("PATCH", `/account/family/${id}`, { name });
                  setEditing(false);
                  refreshAll();
                });
              }}
            >
              <input className="ap-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-label="Portfolio name" />
              <button type="submit" className="ap-btn-primary" disabled={busy || name.trim().length < 2}>
                Save
              </button>
              <button type="button" className="db-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </form>
          ) : (
            <h2>{data.name}</h2>
          )}
          {!editing && (
            <div className="ap-row">
              <label className="ap-check">
                <input
                  type="checkbox"
                  checked={data.includeSelf}
                  disabled={busy}
                  onChange={(e) => act(async () => (await send("PATCH", `/account/family/${id}`, { includeSelf: e.target.checked }), refreshAll()))}
                />{" "}
                Include my account
              </label>
              <button
                type="button"
                className="db-btn"
                onClick={() => {
                  setName(data.name);
                  setEditing(true);
                }}
              >
                Rename
              </button>
              <button type="button" className="db-btn ap-danger-text" onClick={() => setConfirm({ kind: "delete" })}>
                Delete
              </button>
            </div>
          )}
        </div>
        {confirm && confirm.kind === "delete" && (
          <Confirm
            text={`Delete “${data.name}”? Members are removed from it; their own accounts are not affected.`}
            confirmLabel="Delete portfolio"
            busy={busy}
            onCancel={() => setConfirm(null)}
            onConfirm={() => act(async () => (await send("DELETE", `/account/family/${id}`), setConfirm(null), onDeleted()))}
          />
        )}
        {actionError && <p className="db-error">{actionError}</p>}

        <div className="db-cards">
          <Stat label="Accounts" value={t.accounts} note={t.loaded < t.accounts ? `${t.accounts - t.loaded} couldn't load` : data.includeSelf ? "Including yours" : "Members only"} />
          <Stat label="Invested" value={inr(t.invested)} note="At cost" />
          <Stat label="Current value" value={inr(t.value)} note={lastDate ? `At last close · ${fmtDate(lastDate)}` : "No closing prices loaded"} />
          <Stat label="Unrealised P&L" value={t.pnl !== null ? inrSigned(t.pnl) : "—"} valueClass={tone(t.pnl)} note={t.unpriced ? `${t.unpriced} stock${t.unpriced === 1 ? "" : "s"} not priced` : "On priced holdings"} />
        </div>
      </section>

      <div className="ap-stack">
        <section className="db-card">
          <div className="db-card__head">
            <h2>Members</h2>
            <span className="db-muted">{data.members.length}</span>
          </div>
          {data.members.length === 0 ? (
            <p className="db-empty">No accounts yet. Add a member, or include your own account.</p>
          ) : (
            <div className="db-table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th className="num">Invested</th>
                    <th className="num">Value</th>
                    <th className="num">P&amp;L</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.members.map((m) => (
                    <tr key={m.account}>
                      <td>
                        <span className="db-sym">{m.name || m.account}</span>
                        <span className="db-sub">
                          {m.account}
                          {m.self ? " · You" : ""}
                          {m.ok ? ` · ${m.holdings} holding${m.holdings === 1 ? "" : "s"}` : ""}
                        </span>
                      </td>
                      {m.ok ? (
                        <>
                          <td className="num">{inr(m.invested)}</td>
                          <td className="num">{inr(m.value)}</td>
                          <td className={`num ${tone(m.pnl)}`}>{m.pnl !== null ? inrSigned(m.pnl) : "—"}</td>
                        </>
                      ) : (
                        <td className="num" colSpan={3}>
                          <span className="db-error">Couldn't load</span>
                        </td>
                      )}
                      <td className="num">
                        {!m.self && (
                          <button type="button" className="ap-link ap-danger-text" onClick={() => setConfirm({ kind: "remove", member: m })}>
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {confirm && confirm.kind === "remove" && (
            <Confirm
              text={`Remove ${confirm.member.name || confirm.member.account} from “${data.name}”? To add them again they'll need to share a new code.`}
              confirmLabel="Remove member"
              busy={busy}
              onCancel={() => setConfirm(null)}
              onConfirm={() =>
                act(async () => {
                  await send("DELETE", `/account/family/${id}/members/${encodeURIComponent(confirm.member.account)}`);
                  setConfirm(null);
                  refreshAll();
                })
              }
            />
          )}
        </section>
        <AddMember portfolio={data} onAdded={refreshAll} />
      </div>

      <section className="db-card">
        <div className="db-card__head">
          <h2>Combined holdings</h2>
          <span className="db-muted">{data.holdings.length} stocks</span>
        </div>
        {data.holdings.length === 0 ? (
          <p className="db-empty">No holdings across these accounts.</p>
        ) : (
          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th className="num">Qty</th>
                  <th className="num">Held by</th>
                  <th className="num">Invested</th>
                  <th className="num">Last close</th>
                  <th className="num">Value</th>
                  <th className="num">P&amp;L</th>
                </tr>
              </thead>
              <tbody>
                {data.holdings.map((h) => (
                  <tr key={h.symbol}>
                    <td className="db-sym">{h.symbol}</td>
                    <td className="num">{qty(h.quantity)}</td>
                    <td className="num">{h.holders}</td>
                    <td className="num">{inr(h.invested)}</td>
                    <td className="num">{h.close !== null ? inr(h.close) : <span className="db-muted">Not priced</span>}</td>
                    <td className="num">{inr(h.value)}</td>
                    <td className={`num ${tone(h.pnl)}`}>{h.pnl !== null ? inrSigned(h.pnl) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// --- Page --------------------------------------------------------------------------------------

function SharedWithMe({ items, onLeft }) {
  const [leaving, setLeaving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  if (items.length === 0) return null;
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Shared with you</h2>
      </div>
      <p className="ap-help">These family portfolios include your account, so their owners can see your holdings.</p>
      <ul className="db-list">
        {items.map((s) => (
          <li key={s.id}>
            <div>
              <span className="db-sym">{s.name}</span>
              <span className="db-sub">Owner: {s.ownerName || "—"}</span>
            </div>
            {leaving === s.id ? (
              <span className="ap-row">
                <button
                  type="button"
                  className="ap-btn-danger"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setError(null);
                    try {
                      await send("POST", `/account/family/${s.id}/leave`);
                      setLeaving(null);
                      onLeft();
                    } catch (err) {
                      setError(err.message);
                    }
                    setBusy(false);
                  }}
                >
                  Leave
                </button>
                <button type="button" className="db-btn" onClick={() => setLeaving(null)}>
                  Cancel
                </button>
              </span>
            ) : (
              <button type="button" className="ap-link ap-danger-text" onClick={() => setLeaving(s.id)}>
                Leave…
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && <p className="db-error">{error}</p>}
    </section>
  );
}

function FamilyPortfolios() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, data, error, reload } = usePageData("/account/family");

  // The selected portfolio is the last path segment: /account/family/<id>.
  const parts = location.pathname.split("/").filter(Boolean);
  const familyAt = parts.lastIndexOf("family");
  const selectedId = familyAt >= 0 ? parts[familyAt + 1] || null : null;
  const base = `/${parts.slice(0, familyAt + 1).join("/")}`;
  const select = (id) => navigate(id ? `${base}/${id}` : base);

  const portfolios = data ? data.portfolios : [];
  const selected = portfolios.find((p) => p.id === selectedId) ? selectedId : portfolios.length ? portfolios[0].id : null;

  return (
    <div className="db-page">
      <PageTop
        loading={loading}
        onRefresh={reload}
        note="See your family's holdings together. A member joins only by sharing a code sent to their own email, and can leave at any time."
      />
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading family portfolios…</p>}
      {data && (
        <div className="ap-family">
          <div className="ap-stack">
            <section className="db-card">
              <div className="db-card__head">
                <h2>Your family portfolios</h2>
              </div>
              {portfolios.length === 0 ? (
                <p className="db-empty">None yet.</p>
              ) : (
                <ul className="ap-picker">
                  {portfolios.map((p) => (
                    <li key={p.id}>
                      <button type="button" className={`ap-picker__item ${p.id === selected ? "ap-picker__item--active" : ""}`} onClick={() => select(p.id)}>
                        <span className="db-sym">{p.name}</span>
                        <span className="db-sub">
                          {p.members.length + (p.includeSelf ? 1 : 0)} account{p.members.length + (p.includeSelf ? 1 : 0) === 1 ? "" : "s"}
                          {p.pendingInvites ? ` · ${p.pendingInvites} invite pending` : ""}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <NewPortfolio
                onCreated={(id) => {
                  reload();
                  select(id);
                }}
              />
            </section>
            <SharedWithMe items={data.sharedWithMe} onLeft={reload} />
          </div>
          <div>
            {selected ? (
              <PortfolioView
                key={selected}
                id={selected}
                onChanged={reload}
                onDeleted={() => {
                  reload();
                  select(null);
                }}
              />
            ) : (
              <section className="db-card">
                <p className="db-empty">Create a family portfolio to see your family's holdings together.</p>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FamilyPortfolios;
