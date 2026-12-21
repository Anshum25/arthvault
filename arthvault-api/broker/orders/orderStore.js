"use strict";

/*
 * Order persistence. Two implementations with identical semantics:
 *  - createMysqlOrderStore: used by the app (tables in database/migrations/2026-12-19-broker-orders.sql)
 *  - createMemoryOrderStore: used only by the automated tests
 *
 * Duplicate protection lives here, not in the browser:
 *  - transition(id, from[], patch) is a compare-and-set: of two concurrent confirms only one
 *    can move REVIEW -> SUBMITTING;
 *  - acquireLock(id) takes the single submission lock; it stays taken while an order is
 *    being sent or its outcome is unknown, so no second order can go out meanwhile.
 */
const COLS = {
  id: "id",
  accountCode: "account_code",
  broker: "broker",
  brokerAccount: "broker_account",
  exchange: "exchange",
  symbol: "symbol",
  brokerSymbol: "broker_symbol",
  token: "instrument_token",
  side: "side",
  quantity: "quantity",
  price: "limit_price",
  product: "product",
  orderType: "order_type",
  state: "state",
  reviewHash: "review_hash",
  reviewExpiresAt: "review_expires_at",
  referencePrice: "reference_price",
  estimatedCharges: "estimated_charges",
  brokerOrderId: "broker_order_id",
  brokerUniqueId: "broker_unique_id",
  brokerStatus: "broker_status",
  brokerMessage: "broker_message",
  filledQuantity: "filled_quantity",
  averagePrice: "average_price",
  submittedAt: "submitted_at",
  lastCheckedAt: "last_checked_at",
  acknowledgedAt: "acknowledged_at",
  createdAt: "created_at",
  updatedAt: "updated_at",
};
const DATE_FIELDS = new Set(["reviewExpiresAt", "submittedAt", "lastCheckedAt", "acknowledgedAt", "createdAt", "updatedAt"]);
const NUM_FIELDS = new Set(["referencePrice", "estimatedCharges", "averagePrice"]);

function toRow(patch) {
  const row = {};
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in COLS)) throw new Error("Unknown order field " + k);
    row[COLS[k]] = DATE_FIELDS.has(k) && v != null ? new Date(v) : v;
  }
  return row;
}
function fromRow(row) {
  if (!row) return null;
  const o = {};
  for (const [k, col] of Object.entries(COLS)) {
    let v = row[col];
    if (v instanceof Date) v = v.toISOString();
    else if (NUM_FIELDS.has(k) && v != null) v = Number(v);
    o[k] = v === undefined ? null : v;
  }
  return o;
}

function createMysqlOrderStore(pool) {
  const q = (sql, params) =>
    new Promise((resolve, reject) => pool.query(sql, params, (err, res) => (err ? reject(err) : resolve(res))));
  return {
    async insert(order) {
      await q("INSERT INTO broker_orders SET ?", [toRow(order)]);
    },
    async get(id) {
      return fromRow((await q("SELECT * FROM broker_orders WHERE id = ?", [id]))[0]);
    },
    async list(accountCode, limit = 50) {
      const rows = await q("SELECT * FROM broker_orders WHERE account_code = ? ORDER BY created_at DESC LIMIT ?", [
        accountCode,
        limit,
      ]);
      return rows.map(fromRow);
    },
    async transition(id, fromStates, patch) {
      const res = await q("UPDATE broker_orders SET ? WHERE id = ? AND state IN (?)", [
        toRow({ ...patch, updatedAt: new Date().toISOString() }),
        id,
        fromStates,
      ]);
      return res.affectedRows === 1;
    },
    async update(id, patch) {
      await q("UPDATE broker_orders SET ? WHERE id = ?", [toRow({ ...patch, updatedAt: new Date().toISOString() }), id]);
    },
    async event(orderId, from, to, detail) {
      await q("INSERT INTO broker_order_events (order_id, at, from_state, to_state, detail) VALUES (?, ?, ?, ?, ?)", [
        orderId,
        new Date(),
        from,
        to,
        detail ? String(detail).slice(0, 255) : null,
      ]);
    },
    async acquireLock(id) {
      const res = await q("UPDATE broker_submit_lock SET holder = ?, taken_at = ? WHERE id = 1 AND holder IS NULL", [
        id,
        new Date(),
      ]);
      return res.affectedRows === 1;
    },
    async releaseLock(id) {
      const res = await q("UPDATE broker_submit_lock SET holder = NULL, taken_at = NULL WHERE id = 1 AND holder = ?", [id]);
      return res.affectedRows === 1;
    },
    async lockHolder() {
      const rows = await q("SELECT holder FROM broker_submit_lock WHERE id = 1");
      if (!rows.length) throw new Error("broker_submit_lock is missing its row; run the migration");
      return rows[0].holder || null;
    },
  };
}

// Test double. Same compare-and-set semantics; operations are atomic per call.
function createMemoryOrderStore() {
  const orders = new Map();
  const events = [];
  let holder = null;
  const clone = (o) => (o ? JSON.parse(JSON.stringify(o)) : null);
  const tick = () => new Promise((r) => setImmediate(r)); // behave asynchronously like a DB
  return {
    events,
    async insert(order) {
      await tick();
      if (orders.has(order.id)) throw new Error("duplicate id");
      toRow(order); // same field validation as the SQL store
      orders.set(order.id, { ...Object.fromEntries(Object.keys(COLS).map((k) => [k, null])), ...clone(order) });
    },
    async get(id) {
      await tick();
      return clone(orders.get(id));
    },
    async list(accountCode, limit = 50) {
      await tick();
      return [...orders.values()]
        .filter((o) => o.accountCode === accountCode)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, limit)
        .map(clone);
    },
    async transition(id, fromStates, patch) {
      await tick();
      const o = orders.get(id);
      if (!o || !fromStates.includes(o.state)) return false;
      toRow(patch);
      Object.assign(o, clone(patch), { updatedAt: new Date().toISOString() });
      return true;
    },
    async update(id, patch) {
      await tick();
      toRow(patch);
      Object.assign(orders.get(id), clone(patch), { updatedAt: new Date().toISOString() });
    },
    async event(orderId, from, to, detail) {
      events.push({ orderId, from, to, detail });
    },
    async acquireLock(id) {
      await tick();
      if (holder) return false;
      holder = id;
      return true;
    },
    async releaseLock(id) {
      await tick();
      if (holder !== id) return false;
      holder = null;
      return true;
    },
    async lockHolder() {
      await tick();
      return holder;
    },
  };
}

module.exports = { createMysqlOrderStore, createMemoryOrderStore, toRow, fromRow };
