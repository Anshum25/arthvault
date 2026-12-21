// Raise Ticket (rebuilt). Open a support ticket on a topic, follow the conversation, reply with
// screenshots or PDFs, and close it when it's sorted. Only your own tickets are ever shown.
// The selected ticket is in the URL: /account/ticket/<id>, or /account/ticket/new for the form.
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import { fmtDate } from "../../exports/Format";
import { usePageData, PageTop, Tabs, StatusBadge } from "../AccountPages/PageKit";

const API = process.env.REACT_APP_REQUEST_BASE_URL || "";
const ACCEPT = ".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf";
const DEFAULT_LIMITS = { filesPerMessage: 3, fileMb: 5, bodyMax: 4000, subjectMax: 120 };

const sizeLabel = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

async function send(method, url, data) {
  const res = await ServerRequest({ method, url, data });
  if (!res || res.error) throw new Error((res && res.message) || "Something went wrong");
  return res.data;
}

// Builds the request body: plain JSON without files, multipart with them.
function bodyWith(fields, files) {
  if (!files.length) return fields;
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  files.forEach((f) => form.append("files", f));
  return form;
}

// --- Attachments picker ------------------------------------------------------------------------

function FilePicker({ files, onChange, limits, disabled }) {
  const [error, setError] = useState(null);

  function add(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    const next = [...files];
    let problem = null;
    for (const f of picked) {
      if (!/\.(png|jpe?g|pdf)$/i.test(f.name)) problem = `${f.name}: only PNG, JPEG or PDF files`;
      else if (f.size > limits.fileMb * 1024 * 1024) problem = `${f.name} is larger than ${limits.fileMb} MB`;
      else if (next.length >= limits.filesPerMessage) problem = `Attach at most ${limits.filesPerMessage} files`;
      else next.push(f);
    }
    setError(problem);
    onChange(next);
  }

  return (
    <div className="ap-attach">
      {files.length > 0 && (
        <ul className="ap-files">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="ap-file">
              <span>{f.name}</span>
              <span className="db-sub">{sizeLabel(f.size)}</span>
              <button type="button" className="ap-link" disabled={disabled} onClick={() => onChange(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length < limits.filesPerMessage && (
        <label className="ap-link ap-attach__add">
          + Attach a screenshot or PDF
          <input type="file" accept={ACCEPT} multiple onChange={add} disabled={disabled} hidden data-testid="file-input" />
        </label>
      )}
      <p className="ap-help">
        Up to {limits.filesPerMessage} files, {limits.fileMb} MB each. Don't include passwords, OTPs or full card or bank numbers.
      </p>
      {error && <p className="db-error">{error}</p>}
    </div>
  );
}

// --- New ticket --------------------------------------------------------------------------------

function NewTicket({ topics, limits, onCreated, onCancel }) {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const t = await send("POST", "/account/support", bodyWith({ topic, subject, message }, files));
      onCreated(t.id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>New ticket</h2>
      </div>
      <form className="ap-form ap-form--wide" onSubmit={submit}>
        <label className="ap-field">
          Topic
          <select className="ap-input" value={topic} onChange={(e) => setTopic(e.target.value)} required disabled={busy}>
            <option value="">Choose a topic</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="ap-field">
          Subject
          <input className="ap-input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={limits.subjectMax} placeholder="A short summary" required disabled={busy} />
        </label>
        <label className="ap-field">
          What happened?
          <textarea
            className="ap-input ap-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={limits.bodyMax}
            placeholder="Include the order, date or amount if it's about one."
            required
            disabled={busy}
          />
          <span className="ap-help ap-count">
            {message.length} / {limits.bodyMax}
          </span>
        </label>
        <FilePicker files={files} onChange={setFiles} limits={limits} disabled={busy} />
        {error && <p className="db-error">{error}</p>}
        <div className="ap-row">
          <button type="submit" className="ap-btn-primary" disabled={busy}>
            {busy ? "Sending…" : "Open ticket"}
          </button>
          {onCancel && (
            <button type="button" className="db-btn" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

// --- Conversation ------------------------------------------------------------------------------

function Message({ ticketId, m }) {
  return (
    <li className={`ap-msg ap-msg--${m.from}`}>
      <div className="ap-msg__meta">
        <strong>{m.from === "you" ? "You" : "Support"}</strong>
        <span className="db-sub">{fmtDate(m.at, true)}</span>
      </div>
      <p className="ap-msg__body">{m.body}</p>
      {m.files.length > 0 && (
        <ul className="ap-files">
          {m.files.map((f) => (
            <li key={f.id} className="ap-file">
              <a href={`${API}/account/support/${encodeURIComponent(ticketId)}/files/${f.id}`} target="_blank" rel="noopener noreferrer">
                {f.name}
              </a>
              <span className="db-sub">{sizeLabel(f.size)}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function TicketView({ id, limits, onChanged }) {
  const { loading, data, error, reload } = usePageData(`/account/support/${encodeURIComponent(id)}`);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [confirmClose, setConfirmClose] = useState(false);

  async function act(fn) {
    setBusy(true);
    setActionError(null);
    try {
      await fn();
      await reload();
      onChanged();
    } catch (err) {
      setActionError(err.message);
    }
    setBusy(false);
  }

  const reply = (e) => {
    e.preventDefault();
    act(async () => {
      await send("POST", `/account/support/${encodeURIComponent(id)}/reply`, bodyWith({ message }, files));
      setMessage("");
      setFiles([]);
    });
  };
  const close = () =>
    act(async () => {
      await send("POST", `/account/support/${encodeURIComponent(id)}/close`);
      setConfirmClose(false);
    });

  if (error && !data) return <section className="db-card"><p className="db-error">{error}</p></section>;
  if (!data) return <section className="db-card"><p className="db-muted">{loading ? "Loading ticket…" : ""}</p></section>;

  const closed = data.status === "Closed";
  return (
    <section className="db-card">
      <div className="db-card__head ap-ticket__head">
        <div>
          <h2>{data.subject}</h2>
          <p className="db-sub">
            {data.topic} · Ticket {data.id} · opened {fmtDate(data.createdAt, true)}
          </p>
        </div>
        <StatusBadge status={data.status} group={String(data.status).toUpperCase()} />
      </div>

      <ol className="ap-thread">
        {data.messages.map((m) => (
          <Message key={m.id} ticketId={data.id} m={m} />
        ))}
      </ol>

      {data.canReply ? (
        <form className="ap-form ap-form--wide ap-reply" onSubmit={reply}>
          <label className="ap-field">
            {closed ? "Reply to reopen this ticket" : "Reply"}
            <textarea
              className="ap-input ap-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={limits.bodyMax}
              required
              disabled={busy}
            />
          </label>
          <FilePicker files={files} onChange={setFiles} limits={limits} disabled={busy} />
          {actionError && <p className="db-error">{actionError}</p>}
          <div className="ap-row">
            <button type="submit" className="ap-btn-primary" disabled={busy || !message.trim()}>
              {busy ? "Sending…" : closed ? "Send and reopen" : "Send reply"}
            </button>
            <span className="ap-spacer" />
            {!closed && !confirmClose && (
              <button type="button" className="db-btn" onClick={() => setConfirmClose(true)} disabled={busy}>
                Close ticket
              </button>
            )}
          </div>
          {confirmClose && (
            <div className="ap-confirm">
              <p>Close this ticket? You can still reply later to reopen it.</p>
              <div className="ap-row">
                <button type="button" className="ap-btn-primary" onClick={close} disabled={busy}>
                  Yes, close it
                </button>
                <button type="button" className="db-btn" onClick={() => setConfirmClose(false)} disabled={busy}>
                  Keep open
                </button>
              </div>
            </div>
          )}
        </form>
      ) : (
        <p className="db-muted">This ticket has reached its message limit. Please open a new ticket.</p>
      )}
    </section>
  );
}

// --- Page --------------------------------------------------------------------------------------

const FILTERS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "answered", label: "Answered" },
  { key: "closed", label: "Closed" },
];

function RaiseTicket() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, data, error, reload } = usePageData("/account/support");
  const [filter, setFilter] = useState("all");

  // /account/ticket/<id> or /account/ticket/new
  const parts = location.pathname.split("/").filter(Boolean);
  const at = parts.lastIndexOf("ticket");
  const segment = at >= 0 ? parts[at + 1] || null : null;
  const base = `/${parts.slice(0, at + 1).join("/")}`;
  const go = (s) => navigate(s ? `${base}/${s}` : base);

  const tickets = data ? data.tickets : [];
  const limits = (data && data.limits) || DEFAULT_LIMITS;
  const shown = filter === "all" ? tickets : tickets.filter((t) => String(t.status).toLowerCase() === filter);
  const creating = segment === "new" || (data && tickets.length === 0);
  const selected = !creating && (tickets.some((t) => t.id === segment) ? segment : tickets.length ? tickets[0].id : null);

  return (
    <div className="db-page">
      <PageTop loading={loading} onRefresh={reload} note="Ask us about funds, orders, holdings or your account. We reply here, usually within one working day.">
        <button type="button" className="ap-btn-primary" onClick={() => go("new")}>
          New ticket
        </button>
      </PageTop>
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading your tickets…</p>}
      {data && (
        <div className="ap-family">
          <section className="db-card">
            <div className="db-card__head">
              <h2>Your tickets</h2>
            </div>
            <Tabs
              label="Filter tickets"
              value={filter}
              onChange={setFilter}
              tabs={FILTERS.map((f) => ({ ...f, count: data.counts[f.key] }))}
            />
            {shown.length === 0 ? (
              <p className="db-empty">{tickets.length === 0 ? "No tickets yet." : "No tickets here."}</p>
            ) : (
              <ul className="ap-picker">
                {shown.map((t) => (
                  <li key={t.id}>
                    <button type="button" className={`ap-picker__item ${t.id === selected ? "ap-picker__item--active" : ""}`} onClick={() => go(t.id)}>
                      <span className="ap-picker__top">
                        <span className="db-sym">{t.subject}</span>
                        <StatusBadge status={t.status} group={String(t.status).toUpperCase()} />
                      </span>
                      <span className="db-sub">
                        {t.topic} · {fmtDate(t.updatedAt)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <div>
            {creating ? (
              <NewTicket
                topics={data.topics}
                limits={limits}
                onCancel={tickets.length ? () => go(null) : null}
                onCreated={(id) => {
                  reload();
                  go(id);
                }}
              />
            ) : (
              selected && <TicketView key={selected} id={selected} limits={limits} onChanged={reload} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RaiseTicket;
