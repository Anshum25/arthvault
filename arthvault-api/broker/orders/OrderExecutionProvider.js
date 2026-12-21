"use strict";

/*
 * OrderExecutionProvider: what the order service needs from any broker. Kept separate
 * from MarketDataProvider so data and execution can come from different vendors.
 *
 *   id, name
 *   verifyOwner()                          -> { clientCode, masked }  (live check with the broker)
 *   estimateCharges(order)                 -> { total, breakup[] } | null  (null = not provided)
 *   getHolding(symbol)                     -> { quantity } | null
 *   placeLimitOrder(order, tag)            -> { brokerOrderId, uniqueOrderId }
 *   listOrders()                           -> BrokerOrder[]  (the broker's own order records)
 *
 * BrokerOrder { brokerOrderId, uniqueOrderId, tag, symbol, side, quantity, price,
 *               rawStatus, filledQuantity, averagePrice, message, updatedAt }
 */

// Internal order states. Only FILLED / PARTIALLY_FILLED / CANCELLED / REJECTED / PENDING
// come from broker records; SUBMITTING and UNCONFIRMED mean we do not know yet.
const STATES = {
  REVIEW: "REVIEW",
  EXPIRED: "EXPIRED",
  SUBMITTING: "SUBMITTING",
  PENDING: "PENDING",
  PARTIALLY_FILLED: "PARTIALLY_FILLED",
  FILLED: "FILLED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
  UNCONFIRMED: "UNCONFIRMED",
};
const FINAL = new Set([STATES.EXPIRED, STATES.FILLED, STATES.REJECTED, STATES.CANCELLED]);
const OPEN_AT_BROKER = new Set([STATES.PENDING, STATES.PARTIALLY_FILLED]);

/*
 * Map a broker order record to an internal state. FILLED only when the broker's record
 * says complete AND the filled quantity equals the order quantity.
 */
function mapBrokerStatus({ rawStatus, filledQuantity, quantity }) {
  const raw = String(rawStatus || "").trim().toLowerCase();
  const filled = Number.isFinite(filledQuantity) ? filledQuantity : 0;
  if (raw === "rejected") return STATES.REJECTED;
  if (raw === "cancelled") return STATES.CANCELLED; // filledQuantity shows any partial fill
  if (raw === "complete") return filled >= quantity ? STATES.FILLED : filled > 0 ? STATES.PARTIALLY_FILLED : STATES.PENDING;
  return filled > 0 ? STATES.PARTIALLY_FILLED : STATES.PENDING;
}

module.exports = { STATES, FINAL, OPEN_AT_BROKER, mapBrokerStatus };
