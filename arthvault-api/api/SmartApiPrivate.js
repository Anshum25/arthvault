"use strict";
const { conn } = require("../connection/index");
const { createBroker } = require("../broker");
const { BrokerError } = require("../broker/errors");
const { readConfig } = require("../broker/config");

// Private, owner-only Angel One integration. Routes are registered in router/index.js
// behind featureGate -> UserAuth -> owner.
let broker = null;
const get = () => (broker = broker || createBroker({ pool: conn }));

const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function featureGate(req, res, next) {
  const cfg = readConfig();
  if (!cfg.enabled) return res.status(404).json({ error: true, message: "Not found" });
  // Only reachable from this machine (or through an SSH tunnel) unless explicitly allowed.
  if (!cfg.allowRemote && !LOOPBACK.has(req.socket.remoteAddress)) {
    return res.status(404).json({ error: true, message: "Not found" });
  }
  res.setHeader("Cache-Control", "no-store");
  if (!req.cookies?.token || req.cookies.token === "false") {
    return res.status(401).json({ error: true, message: "Sign in to ArthVault first" });
  }
  // Every state-changing request must come from the configured web origin, as JSON, with
  // the intent header (blocks cross-site form posts and simple CSRF).
  if (req.method !== "GET") {
    if (!cfg.allowedOrigin || req.get("Origin") !== cfg.allowedOrigin || req.get("X-ArthVault-Intent") !== "private-smartapi" || !req.is("application/json")) {
      return res.status(403).json({ error: true, message: "Request origin or intent header is invalid" });
    }
  }
  next();
}

function owner(req, res, next) {
  if (req.account_code == null || String(req.account_code) !== readConfig().ownerAccount) {
    return res.status(403).json({ error: true, message: "Not available for this account" });
  }
  next();
}

const handle = (fn) => async (req, res) => {
  try {
    res.json({ data: await fn(req, res) });
  } catch (err) {
    if (err instanceof BrokerError) {
      return res.status(err.status).json({ error: true, code: err.code, message: err.message });
    }
    console.error("[private-smartapi]", err && err.code ? err.code : "", err && err.message ? err.message.slice(0, 200) : "");
    res.status(500).json({ error: true, code: "INTERNAL", message: "Internal error. If an order was involved, check its status before doing anything else." });
  }
};

function symbolsParam(value, max) {
  const b = get();
  const list = String(value || "")
    .split(",")
    .map((s) => b.instruments.normalizeSymbol(s))
    .filter(Boolean);
  return [...new Set(list)].slice(0, max);
}

module.exports = {
  featureGate,
  owner,
  capabilities: handle(async () => {
    const b = get();
    b.instruments.ensure().catch(() => {}); // warm the public instrument master in the background
    return {
      session: b.session.status(),
      live: b.orders.liveState(),
      market: b.hub.status(),
      ackPhrase: b.orders.ACK_PHRASE,
    };
  }),
  login: handle(async (req) => get().session.login({ pin: req.body?.pin, totp: req.body?.totp })),
  logout: handle(async () => get().session.logout()),
  accountCheck: handle(async () => {
    const { masked } = await get().executor.verifyOwner();
    return { account: masked, verifiedAt: new Date().toISOString() };
  }),
  search: handle(async (req) => get().marketData.searchInstruments(String(req.query.q || ""))),
  quotes: handle(async (req) => {
    const symbols = symbolsParam(req.query.symbols, 50);
    if (!symbols.length) throw new BrokerError("VALIDATION", "Give at least one NSE symbol", { status: 400 });
    return get().hub.snapshot(symbols);
  }),
  candles: handle(async (req) => get().marketData.getCandles(String(req.query.symbol || ""), String(req.query.range || "1M"))),
  stream: (req, res) => {
    const b = get();
    const symbols = symbolsParam(req.query.symbols, b.config().maxStreamSymbols);
    if (!symbols.length) return res.status(400).json({ error: true, message: "Give at least one NSE symbol" });
    b.hub.attach(req, res, symbols);
  },
  orders: handle(async (req) => get().orders.list(req.account_code)),
  refreshOrders: handle(async (req) => {
    await get().orders.refresh(req.account_code);
    return get().orders.list(req.account_code);
  }),
  order: handle(async (req) => get().orders.get(req.account_code, req.params.id)),
  preview: handle(async (req) => get().orders.preview(req.account_code, req.body || {})),
  confirm: handle(async (req) => get().orders.confirm(req.account_code, req.params.id, req.body || {})),
  reconcile: handle(async (req) => get().orders.reconcile(req.account_code, req.params.id)),
  acknowledge: handle(async (req) => get().orders.acknowledge(req.account_code, req.params.id, req.body || {})),
  disableLive: handle(async () => get().orders.disableLiveOrders()),
};
