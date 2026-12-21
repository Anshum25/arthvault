const test = require("node:test");
const assert = require("node:assert/strict");
const { computeGains, fyOf, fyRange, isLongTerm } = require("../api/Account/Gains");
const { createAccountService } = require("../api/Account/AccountService");

const buy = (symbol, quantity, price, day, seq = 0) => ({ symbol, side: "BUY", quantity, price, day, seq });
const sell = (symbol, quantity, price, day, seq = 0) => ({ symbol, side: "SELL", quantity, price, day, seq });

test("financial years run April to March", () => {
  assert.equal(fyOf("2026-04-01"), "2026-27");
  assert.equal(fyOf("2027-03-31"), "2026-27");
  assert.equal(fyOf("2026-03-31"), "2025-26");
  assert.equal(fyOf("2099-12-31"), "2099-00");
  assert.deepEqual(fyRange("2026-27"), { from: "2026-04-01", to: "2027-03-31" });
  assert.equal(fyRange("2026-28"), null);
  assert.equal(fyRange("26-27"), null);
});

test("long-term means held for more than 12 months", () => {
  assert.equal(isLongTerm("2025-06-10", "2026-06-10"), false, "exactly 12 months is short-term");
  assert.equal(isLongTerm("2025-06-10", "2026-06-11"), true);
  assert.equal(isLongTerm("2024-02-29", "2025-03-01"), true);
});

test("sales are matched first-in, first-out and split into short and long term", () => {
  const r = computeGains(
    [
      buy("TCS", 10, 3000, "2025-01-10"),
      buy("TCS", 10, 3500, "2026-02-01"),
      sell("TCS", 15, 4000, "2026-06-01"),
    ],
    "2026-27"
  );
  assert.equal(r.sales.length, 2);
  assert.deepEqual(
    r.sales.map((s) => [s.quantity, s.buyDay, s.term, s.gain]),
    [
      [10, "2025-01-10", "LONG", 10000],
      [5, "2026-02-01", "SHORT", 2500],
    ]
  );
  assert.equal(r.totals.longTerm, 10000);
  assert.equal(r.totals.shortTerm, 2500);
  assert.equal(r.totals.proceeds, 60000);
});

test("losses are negative and a later year's sales use the lots left over", () => {
  const orders = [
    buy("ITC", 100, 450, "2026-05-01"),
    sell("ITC", 40, 400, "2026-09-01"),
    sell("ITC", 60, 500, "2027-06-01"),
  ];
  const y1 = computeGains(orders, "2026-27");
  assert.equal(y1.totals.shortTerm, -2000);
  assert.equal(y1.sales.length, 1);
  const y2 = computeGains(orders, "2027-28");
  assert.deepEqual(y2.sales.map((s) => [s.quantity, s.term, s.gain]), [[60, "LONG", 3000]]);
  assert.deepEqual(y2.yearsWithSales, ["2027-28", "2026-27"]);
});

test("a sale with no earlier buy on record is cost unknown, not zero cost", () => {
  const r = computeGains([buy("SBIN", 5, 800, "2026-05-01"), sell("SBIN", 8, 1000, "2026-07-01")], "2026-27");
  const unknown = r.sales.find((s) => s.term === "UNKNOWN");
  assert.equal(unknown.quantity, 3);
  assert.equal(unknown.cost, null);
  assert.equal(unknown.gain, null);
  assert.equal(r.totals.shortTerm, 1000, "only the matched 5 shares count");
  assert.equal(r.totals.costUnknownQuantity, 3);
  assert.equal(r.totals.costUnknownProceeds, 3000);
});

test("same-day buy and sell: the buy is matched first", () => {
  const r = computeGains([sell("INFY", 10, 1100, "2026-08-01", 2), buy("INFY", 10, 1000, "2026-08-01", 1)], "2026-27");
  assert.deepEqual(r.sales.map((s) => [s.term, s.gain]), [["SHORT", 1000]]);
});

test("symbols are matched separately; bad rows are ignored", () => {
  const r = computeGains(
    [buy("A", 1, 10, "2026-05-01"), sell("B", 1, 20, "2026-06-01"), { symbol: "A", side: "SELL", quantity: 1, price: null, day: "2026-06-01" }],
    "2026-27"
  );
  assert.equal(r.sales.length, 1);
  assert.equal(r.sales[0].term, "UNKNOWN");
  assert.throws(() => computeGains([], "2026"), /financial year/);
});

test("service: only executed orders count; charges are summed for the year; default year is the current one", async () => {
  const rows = [
    { tradeOrderID: 1, Date: "2026-05-04T04:30:00.000Z", TradeDate: null, stockCode: "TCS", Quantity: "10", Side: "Buy", trxnPrice: "3000", Brokerage: "20", Status: "Complete" },
    { tradeOrderID: 2, Date: "2026-06-04T04:30:00.000Z", TradeDate: null, stockCode: "TCS", Quantity: "4", Side: "Sell", trxnPrice: "3500", STT: "14", Status: "Complete" },
    { tradeOrderID: 3, Date: "2026-06-05T04:30:00.000Z", TradeDate: null, stockCode: "TCS", Quantity: "6", Side: "Sell", trxnPrice: "9999", Status: "Accepted" },
  ];
  const calls = [];
  const svc = createAccountService({
    query: async (sql, params) => (calls.push(params), rows),
    now: () => new Date("2026-12-21T06:00:00Z"),
  });
  const r = await svc.gains("ACC1", {});
  assert.equal(r.fy, "2026-27");
  assert.equal(r.currentFy, "2026-27");
  assert.deepEqual(r.sales.map((s) => [s.quantity, s.gain]), [[4, 2000]], "the accepted sell is ignored");
  assert.equal(r.chargesInYear, 34);
  assert.deepEqual(r.years, ["2026-27"]);
  assert.deepEqual(calls[0], ["ACC1"]);
  await assert.rejects(svc.gains("ACC1", { fy: "2026" }), /fy must look like/);
});
