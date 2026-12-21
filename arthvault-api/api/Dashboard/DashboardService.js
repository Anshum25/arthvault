// Dashboard data for the logged-in account, read only from ArthVault's own tables.
//
// Rules:
// - Each section loads on its own. A failed query marks that section { ok: false } so the UI can
//   say "couldn't load"; it is never replaced with zeros.
// - Prices are NSE closing prices from nse_bhav_latest, returned with their date. Holdings with no
//   closing price are counted as unpriced: their cost is shown, but they are left out of value and
//   P&L instead of being valued at cost.
// - Nothing here talks to a broker or places orders.

const { nseMarketStatus } = require("../../broker/market/marketStatus");

const RECENT_LIMIT = 5;
const PRICE_SERIES = ["EQ", "BE"]; // Preference order when a symbol has both.

const num = (v) => {
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const round2 = (n) => (n === null ? null : Math.round(n * 100) / 100);
// The driver reads a DATE column as local midnight, and ExecuteQuery then serialises that to a UTC
// string (in IST, 18 Dec becomes "2026-12-17T18:30:00.000Z"). Return the local calendar day
// (YYYY-MM-DD) so the date doesn't shift back a day.
const pad2 = (n) => String(n).padStart(2, "0");
const isoDay = (v) => {
  if (!v) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return String(v);
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

function createDashboardService({ query, now = () => new Date(), holidays = [] }) {
  async function section(load) {
    try {
      return { ok: true, data: await load() };
    } catch (err) {
      console.error("[dashboard] section failed:", (err && (err.code || err.message)) || err);
      return { ok: false, error: "Couldn't load this section" };
    }
  }

  // symbol -> { close, date, series } from the latest bhav copy.
  async function closingPrices(symbols) {
    const unique = [...new Set(symbols.filter(Boolean).map((s) => String(s).toUpperCase()))];
    if (unique.length === 0) return new Map();
    const rows = await query(
      "SELECT SYMBOL, SERIES, CLOSE, TIMESTAMP FROM nse_bhav_latest WHERE SYMBOL IN (?) AND SERIES IN (?)",
      [unique, PRICE_SERIES]
    );
    const map = new Map();
    for (const r of rows || []) {
      const close = num(r.CLOSE);
      if (close === null || close <= 0) continue;
      const key = String(r.SYMBOL).toUpperCase();
      const existing = map.get(key);
      if (!existing || PRICE_SERIES.indexOf(r.SERIES) < PRICE_SERIES.indexOf(existing.series)) {
        map.set(key, { close, date: isoDay(r.TIMESTAMP), series: r.SERIES });
      }
    }
    return map;
  }

  async function holdings(accountCode) {
    const rows = await query(
      "SELECT symbol, quantity, price FROM managed_holdings WHERE account_code = ?",
      [accountCode]
    );
    const positions = (rows || [])
      .map((r) => ({ symbol: String(r.symbol || "").toUpperCase(), quantity: num(r.quantity), avgCost: num(r.price) }))
      .filter((p) => p.symbol && p.quantity !== null && p.quantity > 0);

    const prices = await closingPrices(positions.map((p) => p.symbol));

    let invested = 0;
    let pricedCost = 0;
    let value = 0;
    let priced = 0;
    let costUnknown = 0;
    const dates = new Set();

    const items = positions.map((p) => {
      const cost = p.avgCost !== null ? p.quantity * p.avgCost : null;
      if (cost === null) costUnknown += 1;
      else invested += cost;

      const price = prices.get(p.symbol);
      const item = {
        symbol: p.symbol,
        quantity: p.quantity,
        avgCost: p.avgCost,
        invested: round2(cost),
        close: null,
        closeDate: null,
        value: null,
        pnl: null,
        pnlPct: null,
      };
      if (price) {
        const v = p.quantity * price.close;
        item.close = price.close;
        item.closeDate = price.date;
        item.value = round2(v);
        dates.add(String(price.date));
        priced += 1;
        value += v;
        if (cost !== null) {
          pricedCost += cost;
          item.pnl = round2(v - cost);
          item.pnlPct = cost > 0 ? round2(((v - cost) / cost) * 100) : null;
        }
      }
      return item;
    });

    items.sort((a, b) => (b.value ?? b.invested ?? 0) - (a.value ?? a.invested ?? 0));

    const pnl = priced > 0 ? value - pricedCost : null;
    return {
      items,
      totals: {
        count: items.length,
        priced,
        unpriced: items.length - priced,
        costUnknown,
        invested: round2(invested),
        // Value and P&L cover priced holdings only; see `priced` / `unpriced`.
        value: priced > 0 ? round2(value) : null,
        pnl: round2(pnl),
        pnlPct: pnl !== null && pricedCost > 0 ? round2((pnl / pricedCost) * 100) : null,
        priceDates: [...dates].sort(),
      },
    };
  }

  async function cash(accountCode) {
    const [ledger] = await query(
      "SELECT BALANCE, REMARKS FROM frontend_cash WHERE ACCOUNT_CODE = ? AND REMARKS != '***Opening Balance' ORDER BY id DESC LIMIT 1",
      [accountCode]
    );
    const [managed] = await query(
      "SELECT BEGINNING_INTERNAL_CASH, TOTAL_INVESTMENT, TIMESTAMP FROM frontend_cash_managed WHERE ACCOUNT_CODE = ? ORDER BY TIMESTAMP DESC LIMIT 1",
      [accountCode]
    );
    return {
      ledger: ledger ? { balance: num(ledger.BALANCE), remarks: ledger.REMARKS || null } : null,
      managed: managed
        ? { cash: num(managed.BEGINNING_INTERNAL_CASH), totalInvestment: num(managed.TOTAL_INVESTMENT), asOf: managed.TIMESTAMP || null }
        : null,
    };
  }

  async function activity(accountCode) {
    const [stock, mf, funds] = await Promise.all([
      section(async () =>
        (
          await query(
            "SELECT Date, stockCode, stockName, Quantity, Side, orderType, limitPrice, trxnPrice, grossValue, Status FROM order_book WHERE accountCode = ? ORDER BY Date DESC LIMIT ?",
            [accountCode, RECENT_LIMIT]
          )
        ).map((r) => {
          const quantity = num(r.Quantity);
          // Executed price when filled, otherwise the limit price.
          const price = num(r.trxnPrice) ?? num(r.limitPrice);
          return {
            kind: "STOCK_ORDER",
            at: r.Date || null,
            title: `${String(r.Side || "").toUpperCase() || "ORDER"} ${quantity ?? ""} ${r.stockCode || r.stockName || ""}`.replace(/\s+/g, " ").trim(),
            detail: r.orderType || null,
            price,
            // Order value: the recorded gross value, else quantity x price.
            amount: num(r.grossValue) ?? (quantity !== null && price !== null ? round2(quantity * price) : null),
            status: r.Status || null,
          };
        })
      ),
      section(async () =>
        (
          await query(
            "SELECT input_date, scheme_code, isin, tran_type, type, amount, units, status FROM mf_orderbook WHERE account_code = ? ORDER BY input_date DESC LIMIT ?",
            [accountCode, RECENT_LIMIT]
          )
        ).map((r) => ({
          kind: "MF_ORDER",
          at: r.input_date || null,
          title: `${r.tran_type || r.type || "MF order"} ${r.scheme_code || r.isin || ""}`.trim(),
          detail: num(r.units) !== null ? `${num(r.units)} units` : null,
          amount: num(r.amount),
          status: r.status || null,
        }))
      ),
      section(async () =>
        (
          await query(
            "SELECT request_id, request_type, amount, status, input_timestamp FROM frontend_payinout WHERE account_code = ? ORDER BY input_timestamp DESC LIMIT ?",
            [accountCode, RECENT_LIMIT]
          )
        ).map((r) => ({
          kind: "FUNDS",
          at: r.input_timestamp || null,
          title: String(r.request_type || "").toLowerCase() === "payout" ? "Withdrawal request" : "Add funds request",
          detail: null,
          amount: num(r.amount),
          status: r.status || null,
        }))
      ),
    ]);
    return { stockOrders: stock, mfOrders: mf, fundRequests: funds };
  }

  async function watchlist(accountCode) {
    const rows = await query(
      "SELECT stockCode, position FROM frontend_watchlist WHERE account_code = ? ORDER BY position ASC, id ASC",
      [accountCode]
    );
    const symbols = (rows || []).map((r) => String(r.stockCode || "").toUpperCase()).filter(Boolean);
    const prices = await closingPrices(symbols);
    return symbols.map((symbol) => {
      const p = prices.get(symbol);
      return { symbol, close: p ? p.close : null, closeDate: p ? p.date : null };
    });
  }

  async function summary(accountCode) {
    const [h, c, a, w] = await Promise.all([
      section(() => holdings(accountCode)),
      section(() => cash(accountCode)),
      activity(accountCode),
      section(() => watchlist(accountCode)),
    ]);
    const at = now();
    return {
      accountCode,
      generatedAt: at.toISOString(),
      market: nseMarketStatus(at, holidays),
      holdings: h,
      cash: c,
      activity: a,
      watchlist: w,
    };
  }

  return { summary, holdings, cash, activity, watchlist };
}

module.exports = { createDashboardService, RECENT_LIMIT, isoDay };
