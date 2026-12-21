"use strict";
const { E } = require("../errors");

// Angel One implementation of OrderExecutionProvider. NSE cash-equity DELIVERY LIMIT DAY
// orders only; nothing else can be built by this module.
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function createAngelOrderExecutionProvider({ session }) {
  function toBrokerOrder(r) {
    return {
      brokerOrderId: r.orderid != null ? String(r.orderid) : null,
      uniqueOrderId: r.uniqueorderid != null ? String(r.uniqueorderid) : null,
      tag: r.ordertag != null ? String(r.ordertag) : null,
      symbol: typeof r.tradingsymbol === "string" ? r.tradingsymbol.replace(/-EQ$/, "") : null,
      exchange: r.exchange || null,
      side: r.transactiontype || null,
      product: r.producttype || null,
      orderType: r.ordertype || null,
      quantity: num(r.quantity),
      price: num(r.price),
      rawStatus: r.orderstatus || r.status || "",
      filledQuantity: num(r.filledshares) ?? 0,
      averagePrice: num(r.averageprice),
      message: typeof r.text === "string" ? r.text.slice(0, 200) : "",
      updatedAt: r.updatetime || null,
    };
  }

  return {
    id: "angel-one",
    name: "Angel One",
    verifyOwner: () => session.verifyOwner(),

    async estimateCharges(o) {
      try {
        const data = await session.authed("charges", {
          body: {
            orders: [
              {
                product_type: "DELIVERY",
                transaction_type: o.side,
                quantity: String(o.quantity),
                price: o.price,
                exchange: "NSE",
                symbol_name: o.symbol,
                token: o.token,
              },
            ],
          },
        });
        const total = num(data && data.summary && data.summary.total_charges);
        if (total == null) return null;
        const breakup = Array.isArray(data.summary.breakup)
          ? data.summary.breakup
              .map((b) => ({ name: String(b.name || "").slice(0, 60), amount: num(b.amount) }))
              .filter((b) => b.name && b.amount != null)
          : [];
        return { total, breakup, source: "broker" };
      } catch (err) {
        if (err.code === "SESSION_EXPIRED") throw err;
        return null; // shown as "not provided by broker"; never invented
      }
    },

    async getHolding(symbol) {
      const data = await session.authed("holdings", { method: "GET", allowNullData: true });
      const rows = Array.isArray(data) ? data : [];
      const row = rows.find((h) => h && h.exchange === "NSE" && String(h.tradingsymbol).replace(/-EQ$/, "") === symbol);
      return { quantity: row ? num(row.quantity) ?? 0 : 0 };
    },

    async placeLimitOrder(o, tag) {
      const data = await session.authed("placeOrder", {
        body: {
          variety: "NORMAL",
          tradingsymbol: o.brokerSymbol,
          symboltoken: o.token,
          transactiontype: o.side,
          exchange: "NSE",
          ordertype: "LIMIT",
          producttype: "DELIVERY",
          duration: "DAY",
          price: o.price,
          squareoff: "0",
          stoploss: "0",
          quantity: String(o.quantity),
          ordertag: tag,
        },
        timeout: 15000,
      });
      if (!data || !data.orderid) throw E.unknownOutcome("Angel One accepted the request but returned no order id");
      return { brokerOrderId: String(data.orderid), uniqueOrderId: data.uniqueorderid ? String(data.uniqueorderid) : null };
    },

    async listOrders() {
      const data = await session.authed("orderBook", { method: "GET", allowNullData: true });
      return (Array.isArray(data) ? data : []).map(toBrokerOrder);
    },
  };
}

module.exports = { createAngelOrderExecutionProvider };
