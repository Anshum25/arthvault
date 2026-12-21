// Funds (rebuilt). Reads GET /account/funds and records requests with POST /account/funds/request.
// A request is only recorded as Pending for the broker to process: nothing on this page moves
// money. Each request is confirmed on screen before it is sent.
import React, { useState } from "react";
import ServerRequest from "../../exports/ServerRequest";
import { inr, fmtDate } from "../../exports/Format";
import { usePageData, PageTop, SectionError, Stat, StatusBadge, Tabs } from "../AccountPages/PageKit";

const AMOUNT_RE = /^\d+(\.\d{1,2})?$/;
const UTR_RE = /^[A-Za-z0-9]{6,22}$/;

function RequestForm({ funds, onDone }) {
  const [type, setType] = useState("payin");
  const [amount, setAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);

  const { withdraw, limits } = funds;
  const value = Number(amount);
  const payout = type === "payout";

  let problem = null;
  if (amount && !AMOUNT_RE.test(amount.trim())) problem = "Enter the amount in rupees, with at most 2 decimals.";
  else if (amount && value < limits.min) problem = `The minimum is ${inr(limits.min, 0)}.`;
  else if (amount && value > limits.max) problem = "The maximum per request is ₹1,00,00,000.";
  else if (payout && amount && withdraw.available !== null && value > withdraw.available) problem = `You can withdraw up to ${inr(withdraw.available)}.`;
  else if (!payout && utr && !UTR_RE.test(utr.trim())) problem = "A UTR is 6 to 22 letters or digits.";

  const payoutBlocked = payout && (!withdraw.bankAccount || withdraw.available === null || withdraw.available <= 0);
  const ready = amount && !problem && (payout ? !payoutBlocked : UTR_RE.test(utr.trim()));

  function switchType(t) {
    setType(t);
    setConfirming(false);
    setMessage(null);
  }

  async function send() {
    setSending(true);
    const res = await ServerRequest({
      method: "POST",
      url: "/account/funds/request",
      data: payout ? { type, amount: amount.trim() } : { type, amount: amount.trim(), utr: utr.trim() },
    });
    setSending(false);
    setConfirming(false);
    if (!res || res.error) {
      setMessage({ error: true, text: (res && res.message) || "Couldn't record the request" });
      return;
    }
    setMessage({ error: false, text: `${payout ? "Withdrawal" : "Add funds"} request for ${inr(res.data.amount)} recorded as Pending.` });
    setAmount("");
    setUtr("");
    onDone();
  }

  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>New request</h2>
      </div>
      <div className="ap-form">
        <Tabs
          label="Request type"
          value={type}
          onChange={switchType}
          tabs={[
            { key: "payin", label: "Add funds" },
            { key: "payout", label: "Withdraw" },
          ]}
        />

        {payout ? (
          <p className="ap-help">
            {withdraw.bankAccount ? `Paid to your bank account ${withdraw.bankAccount}. ` : ""}
            Available to withdraw: <strong>{inr(withdraw.available)}</strong>
            {withdraw.pending ? ` (after ${inr(withdraw.pending)} already pending)` : ""}.
          </p>
        ) : (
          <p className="ap-help">Transfer the money from your bank first, then enter the amount and the transfer's UTR / reference number here.</p>
        )}
        {payout && !withdraw.bankAccount && <p className="db-error">No bank account is on file for this account, so a withdrawal can't be requested.</p>}

        <label className="ap-field">
          Amount (₹)
          <input
            className="ap-input"
            inputMode="decimal"
            placeholder={payout ? "e.g. 5000" : "e.g. 25000"}
            value={amount}
            disabled={confirming || payoutBlocked}
            onChange={(e) => {
              setAmount(e.target.value);
              setMessage(null);
            }}
          />
        </label>
        {!payout && (
          <label className="ap-field">
            UTR / reference number
            <input
              className="ap-input"
              placeholder="From your bank's transfer receipt"
              value={utr}
              disabled={confirming}
              onChange={(e) => {
                setUtr(e.target.value);
                setMessage(null);
              }}
            />
          </label>
        )}
        {problem && <p className="db-error">{problem}</p>}

        {confirming ? (
          <div className="ap-confirm">
            <p>
              Record a <strong>{payout ? "withdrawal" : "add funds"}</strong> request for <strong>{inr(value)}</strong>
              {payout ? ` to ${withdraw.bankAccount}` : ` with UTR ${utr.trim().toUpperCase()}`}?
            </p>
            <p className="ap-help">It is saved as Pending for your broker to process. No money moves from this page.</p>
            <div className="ap-row">
              <button type="button" className="ap-btn-primary" onClick={send} disabled={sending}>
                {sending ? "Recording…" : "Yes, record request"}
              </button>
              <button type="button" className="db-btn" onClick={() => setConfirming(false)} disabled={sending}>
                Back
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="ap-btn-primary" disabled={!ready} onClick={() => setConfirming(true)}>
            Review request
          </button>
        )}
        {message && <p className={message.error ? "db-error" : "ap-success"}>{message.text}</p>}
      </div>
    </section>
  );
}

const REQUEST_TABS = [
  ["ALL", "All"],
  ["PENDING", "Pending"],
  ["APPROVED", "Approved"],
  ["REJECTED", "Rejected"],
];

function RequestsCard({ requests }) {
  const [tab, setTab] = useState("ALL");
  if (!requests.ok)
    return (
      <section className="db-card">
        <SectionError what="fund requests" />
      </section>
    );
  const items = requests.data.filter((r) => tab === "ALL" || r.group === tab);
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Requests</h2>
        <Tabs
          label="Request status"
          value={tab}
          onChange={setTab}
          tabs={REQUEST_TABS.map(([key, label]) => ({ key, label, count: requests.data.filter((r) => key === "ALL" || r.group === key).length }))}
        />
      </div>
      {items.length === 0 ? (
        <p className="db-empty">{requests.data.length === 0 ? "No fund requests yet." : "No requests with this status."}</p>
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
              {items.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDate(r.at, true)}</td>
                  <td>{r.type === "PAYOUT" ? "Withdrawal" : "Add funds"}</td>
                  <td>
                    {r.utr || "—"}
                    {r.bankAccount && <span className="db-sub">Bank {r.bankAccount}</span>}
                  </td>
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
  );
}

function LedgerCard({ ledger }) {
  return (
    <section className="db-card">
      <div className="db-card__head">
        <h2>Cash ledger</h2>
        <span className="db-muted">Latest first</span>
      </div>
      {!ledger.ok ? (
        <SectionError what="the cash ledger" />
      ) : ledger.data.length === 0 ? (
        <p className="db-empty">No cash entries recorded.</p>
      ) : (
        <ul className="db-list">
          {ledger.data.map((l) => (
            <li key={l.id}>
              <span>{l.remarks || "Entry"}</span>
              <span className="num">{inr(l.balance)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FundsManagement() {
  const { loading, data, error, reload } = usePageData("/account/funds");
  const cash = data && data.cash;
  const balance = cash && cash.ok ? (cash.data.ledger ? cash.data.ledger.balance : null) : null;

  return (
    <div className="db-page">
      <PageTop loading={loading} onRefresh={reload} note="Add-funds and withdrawal requests are recorded for your broker to process. Nothing here moves money." />
      {error && <p className="db-error">{error}</p>}
      {!data && loading && <p className="db-muted">Loading funds…</p>}

      {data && (
        <div className="ap-stack">
          <div className="db-cards">
            <Stat label="Cash balance" value={cash.ok ? inr(balance) : "—"} note={!cash.ok ? "Couldn't load" : cash.data.ledger ? "Cash ledger" : "No cash records"} />
            <Stat label="Available to withdraw" value={inr(data.withdraw.available)} note="Balance minus pending withdrawals" />
            <Stat label="Pending withdrawals" value={inr(data.withdraw.pending)} note={data.withdraw.bankAccount ? `To bank ${data.withdraw.bankAccount}` : "No bank account on file"} />
            {cash.ok && cash.data.managed && (
              <Stat label="Managed cash" value={inr(cash.data.managed.cash)} note={cash.data.managed.asOf ? `As of ${fmtDate(cash.data.managed.asOf)}` : "Managed account"} />
            )}
          </div>
          <div className="ap-split">
            <RequestsCard requests={data.requests} />
            <div className="ap-stack">
              <RequestForm funds={data} onDone={reload} />
              <LedgerCard ledger={data.ledger} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FundsManagement;
