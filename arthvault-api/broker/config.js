"use strict";
const path = require("node:path");

// All switches are read at call time from the environment, so a restart with a changed .env
// is all that is needed. Everything defaults to OFF / read-only.
function num(value, fallback) {
  const n = Number(value);
  return value !== undefined && value !== "" && Number.isFinite(n) ? n : fallback;
}

function readConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  const enabled = !production && env.ANGEL_SMARTAPI_PRIVATE === "true" && !!env.ANGEL_SMARTAPI_OWNER_ACCOUNT;
  const maxQty = num(env.ANGEL_SMARTAPI_MAX_QTY, NaN);
  const maxOrderValue = num(env.ANGEL_SMARTAPI_MAX_ORDER_INR, NaN);
  return {
    production,
    // Private integration as a whole (market data + order screens). Never in production.
    enabled,
    ownerAccount: env.ANGEL_SMARTAPI_OWNER_ACCOUNT || "",
    // Requests must come over loopback (localhost or an SSH tunnel) unless explicitly allowed.
    allowRemote: env.ANGEL_SMARTAPI_ALLOW_REMOTE === "true",
    allowedOrigin: (env.ANGEL_SMARTAPI_ORIGIN || "").replace(/\/$/, ""),

    // Angel One app + account
    apiKey: env.ANGEL_SMARTAPI_KEY || "",
    clientCode: (env.ANGEL_SMARTAPI_CLIENT_CODE || "").toUpperCase(),
    localIp: env.ANGEL_SMARTAPI_LOCAL_IP || "127.0.0.1",
    publicIp: env.ANGEL_SMARTAPI_PUBLIC_IP || "",
    macAddress: env.ANGEL_SMARTAPI_MAC_ADDRESS || "",

    // Market data
    instrumentCacheFile:
      env.ANGEL_SMARTAPI_INSTRUMENT_CACHE || path.join(__dirname, "..", ".cache", "angel-nse-eq.json"),
    staleAfterMs: num(env.MARKET_DATA_STALE_AFTER_MS, 60000),
    maxStreamSymbols: Math.min(num(env.MARKET_DATA_MAX_SYMBOLS, 50), 200),
    // Comma-separated YYYY-MM-DD exchange holidays. Without it, status is timetable-only.
    nseHolidays: (env.NSE_HOLIDAYS || "").split(",").map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)),

    // Live orders: server-side opt-in, owner only, never in production.
    liveOrders: enabled && env.ANGEL_SMARTAPI_ALLOW_ORDERS === "true",
    maxQty,
    maxOrderValue,
    reviewTtlMs: num(env.ANGEL_SMARTAPI_REVIEW_TTL_MS, 60000),
    // Warn on the review screen when the limit price is this far from the last price.
    priceWarnPct: num(env.ANGEL_SMARTAPI_PRICE_WARN_PCT, 3),
  };
}

function maskClientCode(code) {
  if (!code) return "";
  const s = String(code);
  return s.length <= 3 ? "***" : s.slice(0, 2) + "*".repeat(Math.max(3, s.length - 4)) + s.slice(-2);
}

module.exports = { readConfig, maskClientCode };
