// Account pages (rebuilt). All routes use UserAuth; the account comes from the login token.
//   GET  /account/portfolio       holdings at NSE closing prices, allocation
//   GET  /account/orders          stock order book; ?status=ALL|COMPLETE|OPEN|REJECTED|CANCELLED&q=&from=&to=
//   GET  /account/funds           cash, ledger, fund requests, withdrawable amount
//   POST /account/funds/request   record an add-funds (payin, needs UTR) or withdrawal (payout) request
//   GET  /account/mf              mutual fund holdings, SIPs and orders
//   GET  /account/reports/gains   realised gains for a financial year (?fy=2026-27), FIFO
//   Family portfolios (see Family.js for the consent rules):
//   GET  /account/family                       my portfolios and the ones I'm included in
//   POST /account/family                       create { name, includeSelf }
//   GET  /account/family/:id                   combined holdings
//   PATCH /account/family/:id                  rename / include-me { name?, includeSelf? }
//   DELETE /account/family/:id                 delete
//   POST /account/family/:id/invite            send a code to a member { email, pan }
//   POST /account/family/:id/verify            add the member { inviteId, code }
//   DELETE /account/family/:id/members/:account remove a member
//   POST /account/family/:id/leave             leave someone else's family portfolio
const { ExecuteQuery } = require("../../exports/ExecuteQuery");
const { conn } = require("../../connection/index");
const { createAccountService, AccountError } = require("./AccountService");
const { createFamilyService, FamilyError } = require("./Family");
const { createDashboardService } = require("../Dashboard/DashboardService");

function withTransaction(fn) {
  return new Promise((resolve, reject) => {
    conn.getConnection((err, db) => {
      if (err) return reject(err);
      const run = (sql, params) => new Promise((ok, no) => db.query(sql, params, (e, r) => (e ? no(e) : ok(r))));
      db.beginTransaction(async (beginErr) => {
        if (beginErr) {
          db.release();
          return reject(beginErr);
        }
        try {
          const result = await fn(run);
          db.commit((commitErr) => {
            if (commitErr) return db.rollback(() => (db.release(), reject(commitErr)));
            db.release();
            resolve(result);
          });
        } catch (e) {
          db.rollback(() => {
            db.release();
            reject(e);
          });
        }
      });
    });
  });
}

const service = createAccountService({ query: ExecuteQuery, withTransaction });

// Local development only (same switch as login OTPs): print family invite codes to the API log
// instead of emailing them. Never set these on a server.
const PRINT_CODES = process.env.NODE_ENV === "development" && process.env.DEV_PRINT_OTP === "true";
const escapeHtml = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function deliverFamilyCode({ to, name, portfolioName, ownerName, code }) {
  if (PRINT_CODES) {
    console.log(`DEVELOPMENT FAMILY INVITE CODE: ${code}`);
    return;
  }
  const SendEmail = require("../Common/SendEmail");
  const html = `<p>Hello ${escapeHtml(name || "")},</p>
<p>${escapeHtml(ownerName || "An ArthVault customer")} wants to add your account to their family portfolio
“${escapeHtml(portfolioName)}”. Once added, they will be able to see your holdings.</p>
<p>If you agree, give them this code: <strong>${code}</strong>. It expires in 10 minutes.</p>
<p>If you don't agree, ignore this email. You can leave a family portfolio at any time from ArthVault.</p>`;
  const ok = await SendEmail([to], "Family portfolio request", "", html);
  if (!ok) throw new Error("email not sent");
}

const family = createFamilyService({
  query: ExecuteQuery,
  withTransaction,
  holdingsOf: createDashboardService({ query: ExecuteQuery }).holdings,
  deliver: deliverFamilyCode,
});

function handler(label, fn) {
  return async (req, res) => {
    if (!req.account_code) return res.status(401).json({ error: true, message: "Sign in first" });
    try {
      return res.json({ error: false, data: await fn(req) });
    } catch (err) {
      if (err instanceof AccountError || err instanceof FamilyError) return res.status(err.status).json({ error: true, message: err.message });
      console.error(`[account] ${label} failed:`, (err && (err.code || err.message)) || err);
      return res.status(500).json({ error: true, message: `Couldn't load ${label}` });
    }
  };
}

module.exports = {
  portfolio: handler("the portfolio", (req) => service.portfolio(req.account_code)),
  orders: handler("orders", (req) => service.orders(req.account_code, req.query || {})),
  funds: handler("funds", (req) => service.funds(req.account_code)),
  requestFunds: handler("the fund request", (req) => service.requestFunds(req.account_code, req.body || {})),
  mutualFunds: handler("mutual funds", (req) => service.mutualFunds(req.account_code)),
  gains: handler("the gains report", (req) => service.gains(req.account_code, req.query || {})),
  familyList: handler("family portfolios", (req) => family.list(req.account_code)),
  familyCreate: handler("the family portfolio", (req) => family.create(req.account_code, req.body || {})),
  familyDetails: handler("the family portfolio", (req) => family.details(req.account_code, req.params.id)),
  familyUpdate: handler("the family portfolio", (req) => family.update(req.account_code, req.params.id, req.body || {})),
  familyRemove: handler("the family portfolio", (req) => family.remove(req.account_code, req.params.id)),
  familyInvite: handler("the invite", (req) => family.invite(req.account_code, req.params.id, req.body || {})),
  familyVerify: handler("the invite", (req) => family.verify(req.account_code, req.params.id, req.body || {})),
  familyRemoveMember: handler("the member", (req) => family.removeMember(req.account_code, req.params.id, req.params.account)),
  familyLeave: handler("the family portfolio", (req) => family.leave(req.account_code, req.params.id)),
};
