const test = require("node:test");
const assert = require("node:assert/strict");
const { createDashboardService } = require("../api/Dashboard/DashboardService");

// Fake query: routes each statement to a table by name and records the parameters.
function fakeDb(tables, { fail = [] } = {}) {
  const calls = [];
  async function query(sql, params) {
    calls.push({ sql, params });
    const table = sql.match(/FROM\s+(\w+)/i)[1];
    if (fail.includes(table)) throw Object.assign(new Error("boom"), { code: "ER_FAKE" });
    const rows = tables[table] || [];
    if (table === "nse_bhav_latest") {
      const [symbols, series] = params;
      return rows.filter((r) => symbols.includes(r.SYMBOL) && series.includes(r.SERIES));
    }
    return rows;
  }
  return { query, calls };
}

const NOW = new Date("2026-12-21T06:00:00Z"); // Monday 11:30 IST

test("holdings: value and P&L cover priced holdings only; unpriced are counted, not valued at cost", async () => {
  const db = fakeDb({
    managed_holdings: [
      { symbol: "infy", quantity: 10, price: 1500 },
      { symbol: "TCS", quantity: 2, price: "3000.50" },
      { symbol: "NOPRICE", quantity: 5, price: 100 },
      { symbol: "SOLD", quantity: 0, price: 100 },
    ],
    nse_bhav_latest: [
      { SYMBOL: "INFY", SERIES: "BE", CLOSE: 1, TIMESTAMP: "2026-12-18" },
      { SYMBOL: "INFY", SERIES: "EQ", CLOSE: 1600, TIMESTAMP: "2026-12-18" },
      { SYMBOL: "TCS", SERIES: "EQ", CLOSE: "2900", TIMESTAMP: "2026-12-18" },
    ],
  });
  const svc = createDashboardService({ query: db.query, now: () => NOW });
  const h = await svc.holdings("ACC1");

  assert.equal(h.items.length, 3, "zero-quantity rows are dropped");
  const infy = h.items.find((i) => i.symbol === "INFY");
  assert.equal(infy.close, 1600, "EQ series preferred over BE");
  assert.equal(infy.pnl, 1000);
  assert.equal(infy.pnlPct, 6.67);
  const none = h.items.find((i) => i.symbol === "NOPRICE");
  assert.equal(none.value, null);
  assert.equal(none.pnl, null);
  assert.equal(none.invested, 500);

  assert.equal(h.totals.invested, 15000 + 6001 + 500);
  assert.equal(h.totals.value, 16000 + 5800);
  assert.equal(h.totals.pnl, 21800 - 21001, "P&L excludes the unpriced holding's cost");
  assert.equal(h.totals.priced, 2);
  assert.equal(h.totals.unpriced, 1);
  assert.deepEqual(h.totals.priceDates, ["2026-12-18"]);
});

test("holdings: none priced -> value and P&L are null, not zero", async () => {
  const db = fakeDb({ managed_holdings: [{ symbol: "ABC", quantity: 1, price: 10 }] });
  const h = await createDashboardService({ query: db.query }).holdings("ACC1");
  assert.equal(h.totals.value, null);
  assert.equal(h.totals.pnl, null);
  assert.equal(h.totals.invested, 10);
});

test("holdings: empty account", async () => {
  const db = fakeDb({});
  const h = await createDashboardService({ query: db.query }).holdings("ACC1");
  assert.deepEqual(h.items, []);
  assert.equal(h.totals.count, 0);
  assert.equal(h.totals.value, null);
  assert.ok(!db.calls.some((c) => /nse_bhav_latest/.test(c.sql)), "no price lookup for no symbols");
});

test("every query is scoped to the logged-in account", async () => {
  const db = fakeDb({ managed_holdings: [{ symbol: "X", quantity: 1, price: 1 }], frontend_watchlist: [{ stockCode: "Y" }] });
  await createDashboardService({ query: db.query, now: () => NOW }).summary("ACC1");
  for (const c of db.calls) {
    if (/nse_bhav_latest/.test(c.sql)) continue; // public price table
    assert.match(c.sql, /(account_code|ACCOUNT_CODE|accountCode)\s*=\s*\?/, c.sql);
    assert.equal(c.params[0], "ACC1");
  }
});

test("a failing section is reported as failed while the rest still load", async () => {
  const db = fakeDb(
    { frontend_cash: [{ BALANCE: "2500.5", REMARKS: "x" }], frontend_payinout: [{ request_type: "payin", amount: 100, status: "Pending", input_timestamp: "2026-12-19" }] },
    { fail: ["managed_holdings", "order_book"] }
  );
  const s = await createDashboardService({ query: db.query, now: () => NOW }).summary("ACC1");
  assert.equal(s.holdings.ok, false);
  assert.equal(s.holdings.data, undefined, "no zeroed data for a failed section");
  assert.equal(s.cash.ok, true);
  assert.equal(s.cash.data.ledger.balance, 2500.5);
  assert.equal(s.cash.data.managed, null);
  assert.equal(s.activity.stockOrders.ok, false);
  assert.equal(s.activity.fundRequests.ok, true);
  assert.equal(s.activity.fundRequests.data[0].title, "Add funds request");
  assert.equal(s.market.phase, "OPEN");
  assert.equal(s.generatedAt, NOW.toISOString());
});

test("watchlist keeps order and marks symbols without a closing price", async () => {
  const db = fakeDb({
    frontend_watchlist: [{ stockCode: "igl" }, { stockCode: "TCS" }],
    nse_bhav_latest: [{ SYMBOL: "TCS", SERIES: "EQ", CLOSE: 2900, TIMESTAMP: "2026-12-18" }],
  });
  const w = await createDashboardService({ query: db.query }).watchlist("ACC1");
  assert.deepEqual(w, [
    { symbol: "IGL", close: null, closeDate: null },
    { symbol: "TCS", close: 2900, closeDate: "2026-12-18" },
  ]);
});

test("activity titles show plain quantities, not stored decimals", async () => {
  const db = fakeDb({ order_book: [{ Date: "2026-12-02T09:17:00.000Z", stockCode: "SBIN", Quantity: "60.0000", Side: "Buy", orderType: "LIMIT", trxnPrice: "795.10", Status: "Complete" }] });
  const a = await createDashboardService({ query: db.query }).activity("ACC1");
  assert.equal(a.stockOrders.data[0].title, "BUY 60 SBIN");
  assert.equal(a.stockOrders.data[0].price, 795.1);
  assert.equal(a.stockOrders.data[0].amount, 47706, "order value = qty x price when grossValue is missing");
});

test("stock order amount prefers the recorded gross value", async () => {
  const db = fakeDb({ order_book: [{ Date: "2026-12-02", stockCode: "SBIN", Quantity: 60, Side: "Buy", trxnPrice: "795.10", grossValue: "47706.50", Status: "Complete" }] });
  const a = await createDashboardService({ query: db.query }).activity("ACC1");
  assert.equal(a.stockOrders.data[0].amount, 47706.5);
});

test("closing-price dates read as local midnight come back as the calendar day", async () => {
  // As the driver returns it (local Date), and as ExecuteQuery passes it on (that Date as a UTC string).
  for (const stamp of [new Date(2026, 11, 18), new Date(2026, 11, 18).toISOString()]) {
    const db = fakeDb({
      managed_holdings: [{ symbol: "TCS", quantity: 1, price: 2000 }],
      nse_bhav_latest: [{ SYMBOL: "TCS", SERIES: "EQ", CLOSE: 2540, TIMESTAMP: stamp }],
    });
    const svc = createDashboardService({ query: db.query, now: () => NOW });
    const h = await svc.holdings("ACC1");
    assert.equal(h.items[0].closeDate, "2026-12-18", String(stamp));
    assert.deepEqual(h.totals.priceDates, ["2026-12-18"]);
  }
});
