"use strict";
// SUPERSEDED: not used by the app. The live integration is in broker/ (see SMARTAPI_PRIVATE.md).
// Kept only because test/smartapi-private.test.js still exercises it; safe to delete with that test.
const fs = require("node:fs/promises");
const path = require("node:path");
const {randomBytes} = require("node:crypto");
const {SmartApiError} = require("./SmartApiMarketData");

function makeOrders(api, env = process.env) {
  function enabled() {
    return env.NODE_ENV !== "production" && env.ANGEL_SMARTAPI_ALLOW_ORDERS === "true";
  }

  async function verifyBrokerAccount() {
    const expected = env.ANGEL_SMARTAPI_CLIENT_CODE;
    if (!expected) throw new SmartApiError(503, "Expected Angel One client code is not configured");
    const profile = await api.profile();
    if (profile.clientcode !== expected) throw new SmartApiError(403, "Broker session is not the configured owner account");
  }

  function filename(id, kind) {
    if (typeof id !== "string" || !/^[0-9a-f]{16}$/.test(id)) throw new SmartApiError(400, "Invalid order reference");
    const dir = env.ANGEL_SMARTAPI_ORDER_DIR;
    if (!dir || !path.isAbsolute(dir)) throw new SmartApiError(503, "Set an absolute private order storage directory");
    return path.join(dir, id + "." + kind + ".json");
  }
  async function read(id, kind) {
    try { return JSON.parse(await fs.readFile(filename(id, kind), "utf8")); }
    catch (e) { if (e.code === "ENOENT") return null; throw e; }
  }
  async function exclusive(file, value) {
    const handle = await fs.open(file, "wx", 0o600);
    try { await handle.writeFile(JSON.stringify(value)); await handle.sync(); }
    finally { await handle.close(); }
  }
  async function replace(file, value) {
    const tmp = file + "." + randomBytes(6).toString("hex");
    await exclusive(tmp, value);
    await fs.rename(tmp, file);
  }
  function publicly(order) {
    const {id, symbol, token, side, quantity, price, state, brokerOrderId, filledQuantity, expiresAt} = order;
    return {id, symbol, token, side, quantity, price, state, brokerOrderId, filledQuantity, expiresAt};
  }

  async function preview({ symbol, token, side, quantity, price }) {
    if (!enabled()) throw new SmartApiError(403, "Live orders are disabled");
    const maxQty = Number(env.ANGEL_SMARTAPI_MAX_QTY);
    const maxValue = Number(env.ANGEL_SMARTAPI_MAX_ORDER_INR);
    if (!Number.isSafeInteger(maxQty) || maxQty < 1 || !Number.isFinite(maxValue) || maxValue <= 0) {
      throw new SmartApiError(503, "Configure both order limits");
    }
    if (!["BUY", "SELL"].includes(side) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > maxQty ||
        typeof price !== "string" || !/^\d{1,7}(\.\d{1,2})?$/.test(price) || Number(price) <= 0 ||
        Number(price) * quantity > maxValue || typeof symbol !== "string" || !/^[A-Z0-9&.-]{1,30}-EQ$/.test(symbol)) {
      throw new SmartApiError(400, "Invalid NSE delivery limit order or configured cap exceeded");
    }
    await verifyBrokerAccount();
    const quote = await api.quote(token);
    if (quote.symbol !== symbol) throw new SmartApiError(400, "Stock symbol and Angel One token do not match");
    const id = randomBytes(8).toString("hex");
    const order = {id, symbol, token, side, quantity, price, state:"REVIEW", expiresAt: Date.now() + 120000};
    await exclusive(filename(id, "preview"), order);
    return publicly(order);
  }

  async function status(id) {
    const review = await read(id, "preview");
    if (!review) throw new SmartApiError(404, "Order reference not found");
    const claim = await read(id, "claim");
    if (!claim) return publicly(review.expiresAt > Date.now() ? review : {...review, state:"EXPIRED"});
    const result = await read(id, "result");
    if (!result && Date.now() - claim.at < 13000) return publicly({...review, state:"SUBMITTING"});
    await verifyBrokerAccount();
    const book = await api.orderBook();
    const match = Array.isArray(book) && book.find((x) => result?.brokerOrderId
      ? String(x.orderid) === result.brokerOrderId : x.ordertag === id);
    if (!match) return publicly({...review, ...result, state: result?.brokerOrderId ? "PENDING" : "UNCONFIRMED"});
    const raw = String(match.orderstatus || match.status || "").toLowerCase();
    const filled = Number(match.filledshares) || 0;
    const state = raw === "complete" && filled >= review.quantity ? "FILLED"
      : raw === "cancelled" ? "CANCELLED" : raw === "rejected" ? "REJECTED"
      : filled > 0 ? "PARTIALLY_FILLED" : "PENDING";
    return publicly({...review, state, brokerOrderId: String(match.orderid), filledQuantity: filled});
  }

  async function submit(id, confirmation) {
    if (!enabled()) throw new SmartApiError(403, "Live orders are disabled");
    if (confirmation !== "PLACE_REAL_ORDER") throw new SmartApiError(400, "Explicit live order confirmation is required");
    const review = await read(id, "preview");
    if (!review) throw new SmartApiError(404, "Order reference not found");
    if (await read(id, "claim")) return status(id);
    if (review.expiresAt <= Date.now()) throw new SmartApiError(409, "Review expired; start again");
    await verifyBrokerAccount();
    if (review.expiresAt <= Date.now()) throw new SmartApiError(409, "Review expired; start again");
    try { await exclusive(filename(id, "claim"), {at:Date.now()}); }
    catch(e) { if (e.code === "EEXIST") return status(id); throw e; }
    let result;
    try {
      const response = await api.placeLimitOrder({variety:"NORMAL", exchange:"NSE", producttype:"DELIVERY",
        ordertype:"LIMIT", duration:"DAY", tradingsymbol:review.symbol, symboltoken:review.token,
        transactiontype:review.side, price:review.price, quantity:String(review.quantity), ordertag:id});
      result = response?.orderid ? {state:"PENDING", brokerOrderId:String(response.orderid)} : {state:"UNCONFIRMED"};
    } catch { result = {state:"UNCONFIRMED"}; }
    // Never delete the claim, including on timeout or process restart.
    await replace(filename(id, "result"), result);
    return publicly({...review, ...result});
  }
  return {enabled, preview, submit, status};
}
module.exports = {makeOrders};
