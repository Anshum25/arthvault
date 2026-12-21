// Account pages (rebuilt): Portfolio, Orders, Funds and Mutual Funds for the logged-in account,
// read only from ArthVault's own tables.
//
// Rules (same as the dashboard):
// - Every query is scoped to the account from the login token, never from the request body.
// - Each section loads on its own: a failed query marks that section { ok: false } instead of
//   showing zeros.
// - Stock prices are NSE closing prices with their date. A holding without a price is counted as
//   unpriced, not valued at cost. MF units are valued only where a NAV is on file, and that NAV is
//   labelled as having no recorded date.
// - An order is shown as complete only when its stored status says it executed.
// - Fund requests are only recorded (status Pending). Nothing here moves money, contacts a
//   broker or places orders.

const { createDashboardService, isoDay } = require("../Dashboard/DashboardService");
const { computeGains, fyOf, fyRange } = require("./Gains");

const num = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const round2 = (n) => (n === null || n === undefined ? null : Math.round(n * 100) / 100);
const round4 = (n) => (n === null || n === undefined ? null : Math.round(n * 10000) / 10000);
const upper = (v) => String(v || "").trim().toUpperCase();

class AccountError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// ---------------------------------------------------------------------------------------------
// Status mapping
// ---------------------------------------------------------------------------------------------

// Stock orders. Only statuses that say the order executed count as COMPLETE; "accepted",
// "placed" or "routed" mean the order is still open.
const ORDER_STATUS = {
  COMPLETE: ["COMPLETE", "COMPLETED", "EXECUTED", "FILLED", "TRADED"],
  OPEN: ["OPEN", "PENDING", "PLACED", "ROUTED", "ACCEPTED", "TRIGGER PENDING", "NEW", "PARTIALLY FILLED", "PARTIAL"],
  REJECTED: ["REJECTED", "FAILED"],
  CANCELLED: ["CANCELLED", "CANCELED", "EXPIRED"],
};
function orderGroup(status) {
  const s = upper(status);
  for (const [group, names] of Object.entries(ORDER_STATUS)) if (names.includes(s)) return group;
  return "OTHER";
}

const MF_STATUS = {
  ALLOTTED: ["ALLOTTED", "ALLOTED", "COMPLETE", "COMPLETED", "SUCCESS", "PROCESSED"],
  PENDING: ["PENDING", "SUBMITTED", "PLACED", "IN PROGRESS", "PAYMENT PENDING"],
  FAILED: ["REJECTED", "FAILED", "CANCELLED", "CANCELED"],
};
function mfGroup(status) {
  const s = upper(status);
  for (const [group, names] of Object.entries(MF_STATUS)) if (names.includes(s)) return group;
  return "OTHER";
}
const isRedemption = (r) => /REDEEM|REDEMPTION|SELL|SWITCH ?OUT/.test(upper(r.tran_type));

const FUNDS_STATUS = {
  APPROVED: ["APPROVED", "COMPLETE", "COMPLETED", "SUCCESS", "PROCESSED"],
  PENDING: ["PENDING", "SUBMITTED"],
  REJECTED: ["REJECTED", "FAILED", "CANCELLED", "CANCELED"],
};
function fundsGroup(status) {
  const s = upper(status);
  for (const [group, names] of Object.entries(FUNDS_STATUS)) if (names.includes(s)) return group;
  return "OTHER";
}

const maskAccount = (a) => {
  const s = String(a || "").trim();
  if (!s) return null;
  return s.length <= 4 ? s : `•••• ${s.slice(-4)}`;
};

// ---------------------------------------------------------------------------------------------
// Input checks
// ---------------------------------------------------------------------------------------------

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
function checkDay(v, name) {
  if (v === undefined || v === null || v === "") return null;
  const s = String(v);
  if (!DAY_RE.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) throw new AccountError(`${name} must be a date (YYYY-MM-DD)`);
  return s;
}

const FUND_LIMITS = { min: 100, max: 10000000 }; // ₹100 to ₹1 crore per request
const UTR_RE = /^[A-Za-z0-9]{6,22}$/;

function checkAmount(v) {
  const s = String(v === undefined || v === null ? "" : v).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new AccountError("Enter the amount in rupees, with at most 2 decimals");
  const n = Number(s);
  if (n < FUND_LIMITS.min) throw new AccountError(`The minimum is ₹${FUND_LIMITS.min}`);
  if (n > FUND_LIMITS.max) throw new AccountError("The maximum per request is ₹1,00,00,000");
  return n;
}

// ---------------------------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------------------------

// query(sql, params) -> rows. withTransaction(fn) runs fn(run) inside one transaction, where
// run(sql, params) -> rows; it is used only to record fund requests.
function createAccountService({ query, withTransaction, now = () => new Date() }) {
  const dashboard = createDashboardService({ query, now });

  async function section(label, load) {
    try {
      return { ok: true, data: await load() };
    } catch (err) {
      console.error(`[account] ${label} failed:`, (err && (err.code || err.message)) || err);
      return { ok: false, error: "Couldn't load this section" };
    }
  }

  // --- Portfolio ------------------------------------------------------------------------------

  async function portfolio(accountCode) {
    const [holdings, buys] = await Promise.all([
      section("holdings", () => dashboard.holdings(accountCode)),
      section("buy history", () =>
        query(
          "SELECT stockCode, Date, TradeDate, Quantity, Side, trxnPrice, grossValue, Status FROM order_book WHERE accountCode = ? ORDER BY Date ASC",
          [accountCode]
        )
      ),
    ]);
    if (!holdings.ok) return { holdings, allocation: { ok: false, error: holdings.error } };

    // Per symbol: executed buys/sells from the order book (if it loaded).
    const trades = new Map();
    if (buys.ok) {
      for (const r of buys.data || []) {
        if (orderGroup(r.Status) !== "COMPLETE") continue;
        const sym = upper(r.stockCode);
        if (!sym) continue;
        const t = trades.get(sym) || { orders: 0, firstAt: null, lastAt: null };
        t.orders += 1;
        const at = isoDay(r.TradeDate) || r.Date || null;
        if (at && !t.firstAt) t.firstAt = at;
        if (at) t.lastAt = at;
        trades.set(sym, t);
      }
    }

    const totals = holdings.data.totals;
    const items = holdings.data.items.map((h) => {
      const t = trades.get(h.symbol);
      return {
        ...h,
        // Share of the priced portfolio value; null when the holding has no price.
        weight: h.value !== null && totals.value ? round2((h.value / totals.value) * 100) : null,
        orders: buys.ok ? (t ? t.orders : 0) : null,
        firstBought: t ? t.firstAt : null,
        lastTraded: t ? t.lastAt : null,
      };
    });

    const priced = items.filter((i) => i.pnlPct !== null);
    const best = priced.length ? priced.reduce((a, b) => (b.pnlPct > a.pnlPct ? b : a)) : null;
    const worst = priced.length ? priced.reduce((a, b) => (b.pnlPct < a.pnlPct ? b : a)) : null;
    const gainers = priced.filter((i) => i.pnl > 0).length;

    return {
      holdings: { ok: true, data: { items, totals } },
      allocation: {
        ok: true,
        data: {
          slices: items.filter((i) => i.weight !== null).map((i) => ({ symbol: i.symbol, weight: i.weight, value: i.value })),
          best: best ? { symbol: best.symbol, pnlPct: best.pnlPct } : null,
          worst: worst && worst !== best ? { symbol: worst.symbol, pnlPct: worst.pnlPct } : null,
          gainers,
          losers: priced.length - gainers,
        },
      },
      orderHistoryLoaded: buys.ok,
    };
  }

  // --- Orders ---------------------------------------------------------------------------------

  const ORDER_LIMIT = 1000;

  async function orders(accountCode, params = {}) {
    const from = checkDay(params.from, "from");
    const to = checkDay(params.to, "to");
    if (from && to && from > to) throw new AccountError("'from' is after 'to'");
    const status = params.status ? upper(params.status) : "ALL";
    if (!["ALL", ...Object.keys(ORDER_STATUS), "OTHER"].includes(status)) throw new AccountError("Unknown status filter");
    const q = String(params.q || "").trim().toUpperCase().slice(0, 40);

    const where = ["accountCode = ?"];
    const args = [accountCode];
    if (from) {
      where.push("`Date` >= ?");
      args.push(`${from} 00:00:00`);
    }
    if (to) {
      where.push("`Date` <= ?");
      args.push(`${to} 23:59:59`);
    }
    const rows = await query(
      `SELECT tradeOrderID, userOrderID, \`Date\`, TradeDate, stockCode, stockName, Quantity, Side, orderMode, orderType,
              triggerprice, limitPrice, trxnPrice, grossValue, Brokerage, exchangeTransactionsCharges, stampDuty, STT,
              SEBICharges, IGST, Net, trxnRefNo, Status
         FROM order_book WHERE ${where.join(" AND ")} ORDER BY \`Date\` DESC, tradeOrderID DESC LIMIT ?`,
      [...args, ORDER_LIMIT + 1]
    );
    const truncated = rows.length > ORDER_LIMIT;

    const all = rows.slice(0, ORDER_LIMIT).map((r) => {
      const quantity = num(r.Quantity);
      const group = orderGroup(r.Status);
      const executedPrice = group === "COMPLETE" ? num(r.trxnPrice) : null;
      const limitPrice = num(r.limitPrice);
      const price = executedPrice ?? limitPrice;
      const charges = {
        brokerage: num(r.Brokerage),
        exchange: num(r.exchangeTransactionsCharges),
        stampDuty: num(r.stampDuty),
        stt: num(r.STT),
        sebi: num(r.SEBICharges),
        gst: num(r.IGST),
      };
      const chargeValues = Object.values(charges).filter((v) => v !== null);
      return {
        id: r.tradeOrderID,
        ref: r.userOrderID || null,
        at: r.Date || null,
        tradeDate: isoDay(r.TradeDate),
        symbol: upper(r.stockCode) || null,
        name: r.stockName || null,
        side: upper(r.Side) || null,
        quantity,
        product: r.orderMode || null,
        type: r.orderType || null,
        limitPrice,
        triggerPrice: num(r.triggerprice),
        executedPrice,
        value: num(r.grossValue) ?? (quantity !== null && price !== null ? round2(quantity * price) : null),
        charges: chargeValues.length ? { ...charges, total: round2(chargeValues.reduce((a, b) => a + b, 0)) } : null,
        net: num(r.Net),
        exchangeRef: r.trxnRefNo || null,
        status: r.Status || null,
        group,
      };
    });

    const matchesQ = (o) => !q || (o.symbol || "").includes(q) || upper(o.name).includes(q);
    const searched = all.filter(matchesQ);
    const counts = { ALL: searched.length, COMPLETE: 0, OPEN: 0, REJECTED: 0, CANCELLED: 0, OTHER: 0 };
    for (const o of searched) counts[o.group] += 1;
    const items = status === "ALL" ? searched : searched.filter((o) => o.group === status);

    const executed = searched.filter((o) => o.group === "COMPLETE");
    const sum = (list, side) => round2(list.filter((o) => o.side === side).reduce((a, o) => a + (o.value || 0), 0));
    return {
      items,
      counts,
      totals: {
        bought: sum(executed, "BUY"),
        sold: sum(executed, "SELL"),
        charges: round2(executed.reduce((a, o) => a + (o.charges ? o.charges.total : 0), 0)),
      },
      filters: { status, from, to, q: q || null },
      truncated,
    };
  }

  // --- Funds ----------------------------------------------------------------------------------

  async function latestBalance(run, accountCode) {
    const [row] = await run("SELECT BALANCE FROM frontend_cash WHERE ACCOUNT_CODE = ? ORDER BY id DESC LIMIT 1", [accountCode]);
    return row ? num(row.BALANCE) : null;
  }

  const sumPendingPayouts = (requests) =>
    round2(requests.filter((r) => r.type === "PAYOUT" && r.group === "PENDING").reduce((a, r) => a + (r.amount || 0), 0));

  const toRequest = (r) => ({
    id: r.request_id,
    at: r.input_timestamp || null,
    type: upper(r.request_type) === "PAYOUT" ? "PAYOUT" : "PAYIN",
    amount: num(r.amount),
    utr: r.UTR_number || null,
    bankAccount: maskAccount(r.account_number),
    status: r.status || null,
    group: fundsGroup(r.status),
  });

  async function funds(accountCode) {
    const [cash, ledger, requests] = await Promise.all([
      section("cash", () => dashboard.cash(accountCode)),
      section("ledger", async () =>
        (await query("SELECT id, REMARKS, BALANCE FROM frontend_cash WHERE ACCOUNT_CODE = ? ORDER BY id DESC LIMIT 50", [accountCode])).map(
          (r) => ({ id: r.id, remarks: r.REMARKS || null, balance: num(r.BALANCE) })
        )
      ),
      section("fund requests", async () =>
        (
          await query(
            "SELECT request_id, input_timestamp, request_type, account_number, amount, UTR_number, status FROM frontend_payinout WHERE account_code = ? ORDER BY input_timestamp DESC, request_id DESC LIMIT 200",
            [accountCode]
          )
        ).map(toRequest)
      ),
    ]);

    let withdrawable = null;
    if (cash.ok && requests.ok && cash.data.ledger && cash.data.ledger.balance !== null) {
      withdrawable = Math.max(0, round2(cash.data.ledger.balance - sumPendingPayouts(requests.data)));
    }
    const bank = requests.ok ? (requests.data.find((r) => r.bankAccount) || {}).bankAccount || null : null;

    return {
      cash,
      ledger,
      requests,
      withdraw: {
        available: withdrawable,
        pending: requests.ok ? sumPendingPayouts(requests.data) : null,
        bankAccount: bank,
      },
      limits: FUND_LIMITS,
    };
  }

  // Records a request as Pending. Payouts are checked against the cash balance minus payouts
  // already pending, inside one transaction so two requests can't both pass the check.
  async function requestFunds(accountCode, body = {}) {
    const type = upper(body.type);
    if (type !== "PAYIN" && type !== "PAYOUT") throw new AccountError("type must be 'payin' or 'payout'");
    const amount = checkAmount(body.amount);
    let utr = null;
    if (type === "PAYIN") {
      utr = String(body.utr || "").trim().toUpperCase();
      if (!UTR_RE.test(utr)) throw new AccountError("Enter the bank transfer's UTR / reference number (6 to 22 letters or digits)");
    }
    if (!withTransaction) throw new AccountError("Fund requests are not available", 503);

    return withTransaction(async (run) => {
      // Locks this account's requests until commit, so concurrent requests run one at a time.
      const existing = (
        await run(
          "SELECT request_id, input_timestamp, request_type, account_number, amount, UTR_number, status FROM frontend_payinout WHERE account_code = ? ORDER BY request_id DESC FOR UPDATE",
          [accountCode]
        )
      ).map((r) => ({ ...toRequest(r), rawAccount: r.account_number || null }));
      const bankAccount = (existing.find((r) => r.rawAccount) || {}).rawAccount || null;
      const [customer] = await run("SELECT customer_id FROM swiftfolios_customer_accounts WHERE account_code = ? LIMIT 1", [accountCode]);
      const clientId = customer ? customer.customer_id || null : null;

      if (type === "PAYIN") {
        const [dup] = await run("SELECT request_id FROM frontend_payinout WHERE UTR_number = ? LIMIT 1", [utr]);
        if (dup) throw new AccountError("A request with this UTR number already exists", 409);
      } else {
        if (!bankAccount) throw new AccountError("No bank account is on file for this account, so a withdrawal can't be requested", 409);
        const balance = await latestBalance(run, accountCode);
        if (balance === null) throw new AccountError("No cash balance is recorded for this account", 409);
        const available = round2(balance - sumPendingPayouts(existing));
        if (amount > available) {
          throw new AccountError(`You can withdraw up to ₹${Math.max(0, available).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, 409);
        }
      }

      const at = now();
      const result = await run(
        "INSERT INTO frontend_payinout (input_timestamp, client_id, account_code, request_type, account_number, amount, UTR_number, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')",
        [at, clientId || null, accountCode, type === "PAYIN" ? "payin" : "payout", bankAccount, amount, utr]
      );
      return {
        id: result && result.insertId ? result.insertId : null,
        type,
        amount,
        utr,
        bankAccount: maskAccount(bankAccount),
        status: "Pending",
        at: at.toISOString(),
      };
    });
  }

  // --- Mutual funds ---------------------------------------------------------------------------

  async function mutualFunds(accountCode) {
    const rows = await query(
      `SELECT id, input_date, isin, scheme_code, folio_no, type, tran_type, amount, units, tran_nav, internal_order_id,
              status, transaction_date, payment_type
         FROM mf_orderbook WHERE account_code = ? ORDER BY COALESCE(transaction_date, input_date) ASC, id ASC`,
      [accountCode]
    );
    const keyOf = (r) => upper(r.isin) || upper(r.scheme_code) || null;
    const keys = [...new Set(rows.map(keyOf).filter(Boolean))];

    // Scheme names and NAVs are optional extras: if those tables are empty or fail, the page
    // still shows the orders with scheme codes and cost only.
    const isins = [...new Set(rows.map((r) => upper(r.isin)).filter(Boolean))];
    const codes = [...new Set(rows.map((r) => upper(r.scheme_code)).filter(Boolean))];
    const names = new Map();
    const navs = new Map();
    let namesLoaded = true;
    let navLoaded = true;
    if (keys.length) {
      try {
        const products = await query(
          "SELECT ISIN, SCHEME_CODE, SCHEME_NAME FROM mf_master_product WHERE ISIN IN (?) OR SCHEME_CODE IN (?)",
          [isins.length ? isins : [""], codes.length ? codes : [""]]
        );
        for (const p of products || []) {
          if (p.SCHEME_NAME && p.ISIN) names.set(upper(p.ISIN), p.SCHEME_NAME);
          if (p.SCHEME_NAME && p.SCHEME_CODE) names.set(upper(p.SCHEME_CODE), p.SCHEME_NAME);
        }
      } catch (err) {
        namesLoaded = false;
        console.error("[account] mf scheme names failed:", (err && (err.code || err.message)) || err);
      }
      if (isins.length) {
        try {
          for (const n of (await query("SELECT isin, price FROM mf_master_nav_price WHERE isin IN (?)", [isins])) || []) {
            const price = num(n.price);
            if (price !== null && price > 0) navs.set(upper(n.isin), price);
          }
        } catch (err) {
          navLoaded = false;
          console.error("[account] mf nav failed:", (err && (err.code || err.message)) || err);
        }
      }
    }
    const nameOf = (r) => names.get(upper(r.isin)) || names.get(upper(r.scheme_code)) || null;

    // Holdings: allotted purchases add units at their cost; allotted redemptions remove units at
    // the running average cost.
    const holdings = new Map();
    const sips = new Map();
    for (const r of rows) {
      const key = keyOf(r);
      if (!key) continue;
      const group = mfGroup(r.status);
      const units = num(r.units);
      const amount = num(r.amount);

      if (upper(r.type) === "SIP") {
        const sk = `${key}|${r.folio_no || ""}`;
        const s = sips.get(sk) || {
          scheme: r.scheme_code || r.isin,
          isin: r.isin || null,
          name: nameOf(r),
          folio: r.folio_no || null,
          amount: null,
          allotted: 0,
          pending: 0,
          failed: 0,
          invested: 0,
          firstAt: null,
          lastAt: null,
        };
        s.amount = amount ?? s.amount;
        const at = r.transaction_date || r.input_date || null;
        if (at && !s.firstAt) s.firstAt = at;
        if (at) s.lastAt = at;
        if (group === "ALLOTTED") {
          s.allotted += 1;
          s.invested = round2(s.invested + (amount || 0));
        } else if (group === "PENDING") s.pending += 1;
        else if (group === "FAILED") s.failed += 1;
        sips.set(sk, s);
      }

      if (group !== "ALLOTTED" || units === null || units <= 0) continue;
      const h = holdings.get(key) || { scheme: r.scheme_code || r.isin, isin: r.isin || null, name: nameOf(r), folios: new Set(), units: 0, cost: 0, lastNav: null, lastNavAt: null };
      if (r.folio_no) h.folios.add(r.folio_no);
      if (isRedemption(r)) {
        const avg = h.units > 0 ? h.cost / h.units : 0;
        const out = Math.min(units, h.units);
        h.units -= out;
        h.cost -= avg * out;
      } else {
        h.units += units;
        h.cost += amount ?? (num(r.tran_nav) !== null ? num(r.tran_nav) * units : 0);
      }
      if (num(r.tran_nav) !== null) {
        h.lastNav = num(r.tran_nav);
        h.lastNavAt = r.transaction_date || r.input_date || null;
      }
      holdings.set(key, h);
    }

    const items = [...holdings.values()]
      .filter((h) => h.units > 0.0001)
      .map((h) => {
        const nav = h.isin ? navs.get(upper(h.isin)) ?? null : null;
        const value = nav !== null ? round2(nav * h.units) : null;
        const cost = round2(h.cost);
        return {
          scheme: h.scheme,
          isin: h.isin,
          name: h.name,
          folios: [...h.folios],
          units: round4(h.units),
          invested: cost,
          avgNav: h.units > 0 ? round4(h.cost / h.units) : null,
          lastTransactionNav: h.lastNav,
          lastTransactionAt: h.lastNavAt,
          nav,
          value,
          pnl: value !== null ? round2(value - cost) : null,
        };
      })
      .sort((a, b) => (b.invested || 0) - (a.invested || 0));

    const valued = items.filter((i) => i.value !== null);
    const invested = round2(items.reduce((a, i) => a + (i.invested || 0), 0));
    const valuedCost = valued.reduce((a, i) => a + (i.invested || 0), 0);
    const value = valued.length ? round2(valued.reduce((a, i) => a + i.value, 0)) : null;

    const orders = rows
      .slice()
      .reverse()
      .map((r) => ({
        id: r.id,
        at: r.transaction_date || r.input_date || null,
        placedAt: r.input_date || null,
        scheme: r.scheme_code || r.isin || null,
        name: nameOf(r),
        folio: r.folio_no || null,
        kind: upper(r.type) || null,
        transaction: r.tran_type || null,
        amount: num(r.amount),
        units: num(r.units),
        nav: num(r.tran_nav),
        payment: r.payment_type || null,
        ref: r.internal_order_id || null,
        status: r.status || null,
        group: mfGroup(r.status),
      }));

    return {
      holdings: {
        items,
        totals: {
          count: items.length,
          invested,
          valued: valued.length,
          value,
          pnl: value !== null ? round2(value - valuedCost) : null,
        },
      },
      sips: [...sips.values()].sort((a, b) => String(b.lastAt || "").localeCompare(String(a.lastAt || ""))),
      orders,
      sources: { schemeNames: namesLoaded, nav: navLoaded, navDated: false },
    };
  }

  // --- Reports: realised gains ----------------------------------------------------------------

  const istDay = (d) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

  async function gains(accountCode, params = {}) {
    const currentFy = fyOf(istDay(now()));
    const fy = params.fy ? String(params.fy) : currentFy;
    const range = fyRange(fy);
    if (!range) throw new AccountError("fy must look like 2026-27");

    const rows = await query(
      `SELECT tradeOrderID, \`Date\`, TradeDate, stockCode, Quantity, Side, trxnPrice, Brokerage, exchangeTransactionsCharges,
              stampDuty, STT, SEBICharges, IGST, Status
         FROM order_book WHERE accountCode = ? ORDER BY \`Date\` ASC, tradeOrderID ASC`,
      [accountCode]
    );
    const executed = [];
    let skipped = 0;
    let charges = 0;
    for (const r of rows) {
      if (orderGroup(r.Status) !== "COMPLETE") continue;
      const side = upper(r.Side);
      const quantity = num(r.Quantity);
      const price = num(r.trxnPrice);
      // Trade day: the recorded trade date, else the order's day in IST.
      const day = isoDay(r.TradeDate) || (r.Date ? istDay(new Date(r.Date)) : null);
      if (!upper(r.stockCode) || (side !== "BUY" && side !== "SELL") || quantity === null || quantity <= 0 || price === null || !day) {
        skipped += 1;
        continue;
      }
      if (day >= range.from && day <= range.to) {
        for (const c of [r.Brokerage, r.exchangeTransactionsCharges, r.stampDuty, r.STT, r.SEBICharges, r.IGST]) charges += num(c) || 0;
      }
      executed.push({ symbol: upper(r.stockCode), side, quantity, price, day, seq: r.tradeOrderID });
    }

    const result = computeGains(executed, fy);
    const years = new Set([currentFy, ...result.yearsWithSales]);
    return {
      ...result,
      chargesInYear: round2(charges),
      skippedOrders: skipped,
      years: [...years].sort().reverse(),
      currentFy,
    };
  }

  return { portfolio, orders, funds, requestFunds, mutualFunds, gains };
}

module.exports = { createAccountService, AccountError, orderGroup, mfGroup, fundsGroup, FUND_LIMITS };
