// Account pages (rebuilt). All routes use UserAuth; the account comes from the login token.
//   GET  /account/portfolio       holdings at NSE closing prices, allocation
//   GET  /account/orders          stock order book; ?status=ALL|COMPLETE|OPEN|REJECTED|CANCELLED&q=&from=&to=
//   GET  /account/funds           cash, ledger, fund requests, withdrawable amount
//   POST /account/funds/request   record an add-funds (payin, needs UTR) or withdrawal (payout) request
//   GET  /account/mf              mutual fund holdings, SIPs and orders
//   GET  /account/reports/gains   realised gains for a financial year (?fy=2026-27), FIFO
const { ExecuteQuery } = require("../../exports/ExecuteQuery");
const { conn } = require("../../connection/index");
const { createAccountService, AccountError } = require("./AccountService");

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

function handler(label, fn) {
  return async (req, res) => {
    if (!req.account_code) return res.status(401).json({ error: true, message: "Sign in first" });
    try {
      return res.json({ error: false, data: await fn(req) });
    } catch (err) {
      if (err instanceof AccountError) return res.status(err.status).json({ error: true, message: err.message });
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
};
