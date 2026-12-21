"use strict";
const { randomBytes, createHash } = require("node:crypto");
const { E } = require("../errors");
const { STATES, FINAL, OPEN_AT_BROKER, mapBrokerStatus } = require("./OrderExecutionProvider");

/*
 * Real-order workflow for the owner's own account.
 *
 *  preview  -> validates, checks the live session + owner account, fetches a fresh quote,
 *              estimates charges, stores a REVIEW record (expires quickly) and returns the
 *              REAL ORDER review. Nothing is sent to the broker.
 *  confirm  -> needs the review hash and the typed phrase "<SIDE> <QTY> <SYMBOL>". Takes the
 *              single submission lock, moves REVIEW -> SUBMITTING in the database (persisted
 *              BEFORE sending), then sends exactly once. Repeated or concurrent confirms
 *              return the stored order and never send again.
 *  outcome  -> broker order id => PENDING (accepted, not filled). Timeout / unreadable
 *              response => reconcile against the broker's order book by ordertag; if that
 *              cannot settle it => UNCONFIRMED and the lock stays taken (no new orders, no
 *              automatic retry) until reconciliation succeeds or the owner acknowledges
 *              that they checked Angel One themselves.
 *  status   -> only broker order records move an order to PARTIALLY_FILLED / FILLED /
 *              CANCELLED / REJECTED.
 */
const ACK_PHRASE = "I CHECKED ANGEL ONE";

function createOrderService({
  config,
  store,
  executor,
  instruments,
  marketData,
  marketStatus,
  now = () => new Date(),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  reconcileAttempts = 3,
  reconcileDelayMs = 2000,
}) {
  const killSwitch = { disabled: false, at: null };
  const inFlight = new Set();

  const phrase = (o) => `${o.side} ${o.quantity} ${o.symbol}`;

  function liveState() {
    const cfg = config();
    return {
      configured: cfg.liveOrders,
      killSwitch: killSwitch.disabled,
      enabled: cfg.liveOrders && !killSwitch.disabled,
      maxQty: cfg.liveOrders ? cfg.maxQty : null,
      maxOrderValue: cfg.liveOrders ? cfg.maxOrderValue : null,
      scope: "NSE cash equity, DELIVERY, LIMIT, DAY",
    };
  }
  function assertLive() {
    const cfg = config();
    if (!cfg.liveOrders) throw E.disabled("Read-only mode: live orders are not enabled on the server");
    if (killSwitch.disabled) throw E.disabled("Live orders were disabled from the screen; restart the server to re-enable");
    if (!Number.isSafeInteger(cfg.maxQty) || cfg.maxQty < 1 || !(cfg.maxOrderValue > 0)) {
      throw E.config("Set ANGEL_SMARTAPI_MAX_QTY and ANGEL_SMARTAPI_MAX_ORDER_INR on the server");
    }
    return cfg;
  }

  function toPublic(o, extra = {}) {
    if (!o) return null;
    const expired = o.state === STATES.REVIEW && Date.parse(o.reviewExpiresAt) <= now().getTime();
    return {
      id: o.id,
      account: o.brokerAccount,
      broker: o.broker,
      exchange: o.exchange,
      symbol: o.symbol,
      side: o.side,
      quantity: o.quantity,
      price: o.price,
      product: o.product,
      orderType: o.orderType,
      state: expired ? STATES.EXPIRED : o.state,
      brokerOrderId: o.brokerOrderId,
      brokerStatus: o.brokerStatus,
      brokerMessage: o.brokerMessage,
      filledQuantity: o.filledQuantity,
      averagePrice: o.averagePrice,
      referencePrice: o.referencePrice,
      estimatedCharges: o.estimatedCharges,
      createdAt: o.createdAt,
      submittedAt: o.submittedAt,
      lastCheckedAt: o.lastCheckedAt,
      acknowledgedAt: o.acknowledgedAt,
      reviewExpiresAt: o.reviewExpiresAt,
      needsAttention: o.state === STATES.SUBMITTING || (o.state === STATES.UNCONFIRMED && !o.acknowledgedAt),
      ...extra,
    };
  }

  async function transition(o, from, patch, detail) {
    const ok = await store.transition(o.id, from, patch);
    if (ok && patch.state && patch.state !== o.state) await store.event(o.id, o.state, patch.state, detail);
    return ok;
  }

  // Release a lock left behind by an order whose outcome is already known (e.g. a crash
  // between recording the outcome and releasing the lock).
  async function currentBlocker() {
    const holder = await store.lockHolder();
    if (!holder) return null;
    const o = await store.get(holder);
    if (!o || FINAL.has(o.state) || OPEN_AT_BROKER.has(o.state) || o.acknowledgedAt) {
      await store.releaseLock(holder);
      return null;
    }
    return o;
  }

  function validate(input, cfg) {
    const side = input && input.side;
    const quantity = input && input.quantity;
    const price = input && input.price;
    if (side !== "BUY" && side !== "SELL") throw E.validation("Side must be BUY or SELL");
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw E.validation("Quantity must be a whole number of shares");
    if (quantity > cfg.maxQty) throw E.validation(`Quantity is above the configured maximum (${cfg.maxQty})`);
    if (typeof price !== "string" || !/^\d{1,7}(\.\d{1,2})?$/.test(price) || !(Number(price) > 0)) {
      throw E.validation("Enter a limit price in rupees with at most 2 decimals");
    }
    return { side, quantity, price: Number(price).toFixed(2) };
  }

  async function preview(accountCode, input) {
    const cfg = assertLive();
    const { side, quantity, price } = validate(input, cfg);
    const blocker = await currentBlocker();
    if (blocker) throw E.blocked(`Order ${blocker.id} is not settled yet (${blocker.state}). Reconcile or acknowledge it first.`);

    const inst = await instruments.resolve(input.symbol);
    const paise = Math.round(Number(price) * 100);
    const tickPaise = Math.round(inst.tickSize * 100);
    if (tickPaise > 0 && paise % tickPaise !== 0) throw E.validation(`Price must be a multiple of the tick size (${inst.tickSize})`);
    const value = +(Number(price) * quantity).toFixed(2);
    if (value > cfg.maxOrderValue) throw E.validation(`Order value ₹${value} is above the configured maximum (₹${cfg.maxOrderValue})`);

    const account = await executor.verifyOwner();
    const [quote] = await marketData.getQuotes([inst.symbol]);
    if (!quote) throw E.upstream("No current quote from the broker; cannot prepare a review");
    if (quote.upperCircuit && Number(price) > quote.upperCircuit) throw E.validation(`Price is above the upper circuit (${quote.upperCircuit})`);
    if (quote.lowerCircuit && Number(price) < quote.lowerCircuit) throw E.validation(`Price is below the lower circuit (${quote.lowerCircuit})`);

    const warnings = [];
    const market = marketStatus();
    if (market.phase !== "OPEN") warnings.push(`Market is ${market.phase.toLowerCase().replace("_", "-")} (${market.reason}). Angel One may queue or reject a DAY order now.`);
    if (!market.calendarLoaded) warnings.push("Exchange holiday list is not configured; market status uses weekday hours only.");
    const deviation = quote.lastPrice ? ((Number(price) - quote.lastPrice) / quote.lastPrice) * 100 : 0;
    if (Math.abs(deviation) >= cfg.priceWarnPct) {
      warnings.push(`Limit price is ${deviation.toFixed(2)}% from the last traded price ₹${quote.lastPrice}.`);
    }
    if (side === "SELL") {
      const holding = await executor.getHolding(inst.symbol);
      if (!holding || holding.quantity < quantity) {
        throw E.validation(`Angel One shows ${holding ? holding.quantity : 0} ${inst.symbol} shares in holdings; cannot sell ${quantity}`);
      }
      warnings.push("Selling delivery holdings needs CDSL authorisation (DDPI/POA or eDIS TPIN) on your Angel One account.");
    }
    const charges = await executor.estimateCharges({ side, quantity, price, symbol: inst.brokerSymbol, token: inst.token });

    const id = randomBytes(8).toString("hex");
    const created = now();
    const order = {
      id,
      accountCode: String(accountCode),
      broker: executor.id,
      brokerAccount: account.masked,
      exchange: "NSE",
      symbol: inst.symbol,
      brokerSymbol: inst.brokerSymbol,
      token: inst.token,
      side,
      quantity,
      price,
      product: "DELIVERY",
      orderType: "LIMIT",
      state: STATES.REVIEW,
      referencePrice: quote.lastPrice,
      estimatedCharges: charges ? charges.total : null,
      reviewExpiresAt: new Date(created.getTime() + cfg.reviewTtlMs).toISOString(),
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
    };
    order.reviewHash = createHash("sha256")
      .update([id, order.brokerAccount, order.exchange, order.symbol, order.token, side, quantity, price, "DELIVERY", "LIMIT"].join("|"))
      .digest("hex");
    await store.insert(order);
    await store.event(id, null, STATES.REVIEW, null);
    return toPublic(order, {
      reviewHash: order.reviewHash,
      confirmationPhrase: phrase(order),
      orderValue: value,
      charges: charges || null,
      quote: { lastPrice: quote.lastPrice, exchangeTime: quote.exchangeTime, receivedAt: quote.receivedAt, source: quote.source },
      tickSize: inst.tickSize,
      name: inst.name,
      market,
      warnings,
    });
  }

  async function findAtBroker(o) {
    const list = await executor.listOrders();
    const match = list.find((b) => (o.brokerOrderId ? b.brokerOrderId === o.brokerOrderId : b.tag === o.id));
    return match || null;
  }

  async function applyBroker(o, b) {
    const consistent = b.symbol === o.symbol && b.side === o.side && b.quantity === o.quantity;
    if (!consistent) {
      // A record with our tag but different details: do not guess.
      await transition(o, [STATES.SUBMITTING, STATES.UNCONFIRMED], {
        state: STATES.UNCONFIRMED,
        brokerOrderId: b.brokerOrderId,
        brokerMessage: "Broker record found but details differ; check Angel One",
        lastCheckedAt: now().toISOString(),
      }, "mismatch");
      return;
    }
    const state = mapBrokerStatus({ rawStatus: b.rawStatus, filledQuantity: b.filledQuantity, quantity: o.quantity });
    await transition(
      o,
      [STATES.SUBMITTING, STATES.UNCONFIRMED, STATES.PENDING, STATES.PARTIALLY_FILLED],
      {
        state,
        brokerOrderId: b.brokerOrderId,
        brokerUniqueId: b.uniqueOrderId,
        brokerStatus: String(b.rawStatus || "").slice(0, 64),
        brokerMessage: b.message || null,
        filledQuantity: b.filledQuantity,
        averagePrice: b.averagePrice,
        lastCheckedAt: now().toISOString(),
      },
      "broker:" + b.rawStatus
    );
    await store.releaseLock(o.id);
  }

  // Settle an order whose outcome is unknown, using only the broker's records.
  async function reconcileInternal(id, attempts) {
    let o = await store.get(id);
    if (!o || ![STATES.SUBMITTING, STATES.UNCONFIRMED].includes(o.state) || inFlight.has(id)) return o;
    let reachedBroker = false;
    for (let i = 0; i < attempts; i++) {
      if (i > 0) await sleep(reconcileDelayMs);
      try {
        const match = await findAtBroker(o);
        reachedBroker = true;
        if (match) {
          await applyBroker(o, match);
          return store.get(id);
        }
      } catch (err) {
        if (err.code === "SESSION_EXPIRED" || err.code === "SESSION_REQUIRED") break;
      }
    }
    o = await store.get(id);
    if (reachedBroker && o.brokerStatus === "refused") {
      // The broker explicitly refused the request and its order book has no such order.
      await transition(o, [STATES.SUBMITTING, STATES.UNCONFIRMED], { state: STATES.REJECTED, lastCheckedAt: now().toISOString() }, "refused, not in book");
      await store.releaseLock(id);
    } else {
      await transition(
        o,
        [STATES.SUBMITTING, STATES.UNCONFIRMED],
        {
          state: STATES.UNCONFIRMED,
          lastCheckedAt: now().toISOString(),
          brokerMessage:
            o.brokerMessage ||
            (reachedBroker ? "Not found in the Angel One order book yet" : "Could not reach Angel One to check"),
        },
        "unconfirmed"
      );
    }
    return store.get(id);
  }

  async function confirm(accountCode, id, body) {
    let o = typeof id === "string" && /^[0-9a-f]{16}$/.test(id) ? await store.get(id) : null;
    if (!o || o.accountCode !== String(accountCode)) throw E.notFound("Order reference not found");
    if (o.state !== STATES.REVIEW) return toPublic(o); // double click / retry: never sends again
    assertLive();
    if (Date.parse(o.reviewExpiresAt) <= now().getTime()) {
      await transition(o, [STATES.REVIEW], { state: STATES.EXPIRED }, "review expired");
      throw E.conflict("This review expired. Review the order again.");
    }
    if (!body || body.reviewHash !== o.reviewHash) throw E.validation("Review details changed; review the order again");
    if (body.confirmation !== phrase(o)) throw E.validation(`Type exactly: ${phrase(o)}`);

    await executor.verifyOwner(); // fail closed on an expired session or wrong account
    if (Date.parse(o.reviewExpiresAt) <= now().getTime()) {
      await transition(o, [STATES.REVIEW], { state: STATES.EXPIRED }, "review expired");
      throw E.conflict("This review expired. Review the order again.");
    }
    if (!(await store.acquireLock(id))) {
      const fresh = await store.get(id);
      if (fresh.state !== STATES.REVIEW) return toPublic(fresh);
      // A concurrent confirm of this same order holds the lock and is sending it now.
      if ((await store.lockHolder()) === id) return toPublic({ ...fresh, state: STATES.SUBMITTING });
      const blocker = await currentBlocker();
      if (blocker) throw E.blocked(`Order ${blocker.id} is not settled yet (${blocker.state}).`);
      if (!(await store.acquireLock(id))) throw E.blocked("Another order is being submitted");
    }
    // Persist the attempt BEFORE anything is sent.
    const claimed = await transition(o, [STATES.REVIEW], { state: STATES.SUBMITTING, submittedAt: now().toISOString() }, "owner confirmed");
    if (!claimed) {
      await store.releaseLock(id);
      return toPublic(await store.get(id));
    }
    o = await store.get(id);
    inFlight.add(id);
    let placed = null;
    let placeErr = null;
    try {
      placed = await executor.placeLimitOrder(o, id);
    } catch (err) {
      placeErr = err;
    }
    try {
      if (placed) {
        // If recording the accepted order fails, the order stays SUBMITTING with the lock
        // held, and reconciliation by ordertag picks it up; it is never resent.
        await transition(
          o,
          [STATES.SUBMITTING],
          { state: STATES.PENDING, brokerOrderId: placed.brokerOrderId, brokerUniqueId: placed.uniqueOrderId, brokerStatus: "accepted" },
          "broker accepted"
        );
        await store.releaseLock(id);
      } else {
        if (placeErr.definite) {
          await store.update(id, { brokerStatus: "refused", brokerMessage: String(placeErr.message || "Refused").slice(0, 255) });
        }
        inFlight.delete(id);
        await reconcileInternal(id, placeErr.definite ? 1 : reconcileAttempts);
      }
    } catch (dbErr) {
      console.error("[orders] could not record the outcome of", id, dbErr && dbErr.code);
    } finally {
      inFlight.delete(id);
    }
    // Best-effort status refresh; the accepted state stands if this fails.
    await refresh(accountCode, [id]).catch(() => {});
    return toPublic(await store.get(id));
  }

  // One order-book call updates every order that is not final yet.
  async function refresh(accountCode, ids) {
    let orders = (await store.list(String(accountCode), 100)).filter(
      (o) => !FINAL.has(o.state) && o.state !== STATES.REVIEW && !inFlight.has(o.id)
    );
    if (ids) orders = orders.filter((o) => ids.includes(o.id));
    if (!orders.length) return;
    const book = await executor.listOrders();
    for (const o of orders) {
      const match = book.find((b) => (o.brokerOrderId ? b.brokerOrderId === o.brokerOrderId : b.tag === o.id));
      if (match) await applyBroker(o, match);
      else if (OPEN_AT_BROKER.has(o.state)) await store.update(o.id, { lastCheckedAt: now().toISOString() });
    }
  }

  return {
    liveState,
    preview,
    confirm,
    phrase,
    async get(accountCode, id) {
      const o = typeof id === "string" && /^[0-9a-f]{16}$/.test(id) ? await store.get(id) : null;
      if (!o || o.accountCode !== String(accountCode)) throw E.notFound("Order reference not found");
      return toPublic(o);
    },
    async list(accountCode) {
      const blocker = await currentBlocker();
      return { orders: (await store.list(String(accountCode), 100)).map((o) => toPublic(o)), blockedBy: blocker ? blocker.id : null };
    },
    refresh,
    async reconcile(accountCode, id) {
      const o = await store.get(id);
      if (!o || o.accountCode !== String(accountCode)) throw E.notFound("Order reference not found");
      return toPublic(await reconcileInternal(id, 1));
    },
    // The owner checked Angel One personally. The order stays UNCONFIRMED in the record,
    // but it stops blocking new orders. Nothing is resent.
    async acknowledge(accountCode, id, body) {
      const o = await store.get(id);
      if (!o || o.accountCode !== String(accountCode)) throw E.notFound("Order reference not found");
      if (o.state !== STATES.UNCONFIRMED) throw E.conflict("Only an unconfirmed order can be acknowledged");
      if (!body || body.confirmation !== ACK_PHRASE) throw E.validation(`Type exactly: ${ACK_PHRASE}`);
      await store.update(id, { acknowledgedAt: now().toISOString() });
      await store.event(id, o.state, o.state, "owner acknowledged after checking Angel One");
      await store.releaseLock(id);
      return toPublic(await store.get(id));
    },
    disableLiveOrders() {
      killSwitch.disabled = true;
      killSwitch.at = now().toISOString();
      return liveState();
    },
    ACK_PHRASE,
  };
}

module.exports = { createOrderService, ACK_PHRASE };
