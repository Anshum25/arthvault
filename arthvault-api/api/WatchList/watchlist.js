const { conn } = require("../../connection/index");

// Stock watchlist for the logged-in account (table frontend_watchlist).
//
// GET  /fetch_watchlist -> { watchlist: [{ symbol, id }] }   (id = 1-based position)
// POST /push_watchlist  { watchlist: [{ symbol }] } -> { success: true, count }
//
// The original fetch also merged in holding quantity / average cost / returns through
// ClientInfo/GetCustomerStockInfo. That path depends on portfolio code lost in recovery
// (GetDBPortfolio), which made every fetch answer 501, so the list is returned without
// those fields. Restore the merge once the portfolio service is rebuilt.

const MAX_ITEMS = 100;
// NSE/BSE symbols and codes: letters, digits, & . - (e.g. M&M, BAJAJ-AUTO, 500325).
const SYMBOL = /^[A-Z0-9][A-Z0-9&.\-]{0,29}$/;

class WatchlistInputError extends Error {}

function normaliseItems(items) {
  if (!Array.isArray(items)) throw new WatchlistInputError("watchlist must be a list");
  if (items.length > MAX_ITEMS) throw new WatchlistInputError(`A watchlist can hold at most ${MAX_ITEMS} stocks`);
  const seen = new Set();
  const symbols = [];
  for (const item of items) {
    const raw = item && typeof item === "object" ? item.symbol : item;
    const symbol = typeof raw === "string" ? raw.trim().toUpperCase() : "";
    if (!SYMBOL.test(symbol)) throw new WatchlistInputError("Invalid stock symbol in watchlist");
    if (!seen.has(symbol)) {
      seen.add(symbol);
      symbols.push(symbol);
    }
  }
  return symbols;
}

function createWatchlistService(pool) {
  const run = (db, sql, params) =>
    new Promise((resolve, reject) => db.query(sql, params, (err, rows) => (err ? reject(err) : resolve(rows))));

  async function fetch(accountCode) {
    const rows = await run(
      pool,
      "SELECT stockCode AS symbol, position FROM frontend_watchlist WHERE account_code = ? ORDER BY position ASC, id ASC",
      [accountCode]
    );
    return rows.map((r, i) => ({ symbol: String(r.symbol), id: i + 1 }));
  }

  // Replaces the whole list in one transaction, so concurrent saves can't interleave.
  async function replace(accountCode, items) {
    const symbols = normaliseItems(items);
    const db = await new Promise((resolve, reject) => pool.getConnection((err, c) => (err ? reject(err) : resolve(c))));
    try {
      await new Promise((resolve, reject) => db.beginTransaction((err) => (err ? reject(err) : resolve())));
      await run(db, "DELETE FROM frontend_watchlist WHERE account_code = ?", [accountCode]);
      if (symbols.length > 0) {
        await run(db, "INSERT INTO frontend_watchlist (account_code, stockCode, position) VALUES ?", [
          symbols.map((s, i) => [accountCode, s, i + 1]),
        ]);
      }
      await new Promise((resolve, reject) => db.commit((err) => (err ? reject(err) : resolve())));
      return symbols.length;
    } catch (err) {
      await new Promise((resolve) => db.rollback(() => resolve()));
      throw err;
    } finally {
      db.release();
    }
  }

  return { fetch, replace };
}

const service = createWatchlistService(conn);

async function fetchValue(req, res) {
  try {
    const watchlist = await service.fetch(req.account_code);
    res.send({ watchlist });
  } catch (err) {
    console.error("[watchlist] fetch failed:", err && (err.code || err.message));
    res.status(500).send({ error: true, message: "Couldn't load the watchlist" });
  }
}

async function pushValue(req, res) {
  try {
    const count = await service.replace(req.account_code, (req.body || {}).watchlist);
    res.send({ success: true, count });
  } catch (err) {
    if (err instanceof WatchlistInputError) return res.status(400).send({ error: true, message: err.message });
    console.error("[watchlist] save failed:", err && (err.code || err.message));
    res.status(500).send({ error: true, message: "Couldn't save the watchlist" });
  }
}

async function getQuantity(req, res, next) {
  // Loaded on use: its dependency chain needs the encryption keys from .env.
  const { GetIndividualQuantity } = require("../ClientInfo/GetCustomerStockInfo");
  const { code } = req.params;
  const account_code = req.account_code;
  const data = await GetIndividualQuantity(account_code, code);
  res.send(data);
}

module.exports = { fetchValue, pushValue, getQuantity, createWatchlistService, normaliseItems, WatchlistInputError, MAX_ITEMS };
