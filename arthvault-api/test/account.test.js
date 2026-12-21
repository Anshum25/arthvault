const test = require("node:test");
const assert = require("node:assert/strict");
const { createAccountService, orderGroup } = require("../api/Account/AccountService");

// Fake database: routes each statement to a table by name and records every call.
function fakeDb(tables, { fail = [], utrTaken = [] } = {}) {
  const calls = [];
  const inserts = [];
  async function query(sql, params) {
    calls.push({ sql, params });
    const table = sql.match(/(?:FROM|INTO)\s+(\w+)/i)[1];
    if (fail.includes(table)) throw Object.assign(new Error("boom"), { code: "ER_FAKE" });
    if (/^\s*INSERT/i.test(sql)) {
      inserts.push({ table, sql, params });
      return { insertId: 99 };
    }
    if (table === "frontend_payinout" && /UTR_number = \?/.test(sql)) {
      return utrTaken.includes(params[0]) ? [{ request_id: 1 }] : [];
    }
    if (table === "nse_bhav_latest") {
      const [symbols, series] = params;
      return (tables[table] || []).filter((r) => symbols.includes(r.SYMBOL) && series.includes(r.SERIES));
    }
    return tables[table] || [];
  }
  let transactions = 0;
  async function withTransaction(fn) {
    transactions += 1;
    return fn(query);
  }
  return { query, withTransaction, calls, inserts, get transactions() { return transactions; } };
}

const NOW = new Date("2026-12-21T06:00:00Z");
const service = (db) => createAccountService({ query: db.query, withTransaction: db.withTransaction, now: () => NOW });

test("order status: only executed statuses count as complete", () => {
  assert.equal(orderGroup("Complete"), "COMPLETE");
  assert.equal(orderGroup("executed"), "COMPLETE");
  assert.equal(orderGroup("Accepted"), "OPEN");
  assert.equal(orderGroup("Placed"), "OPEN");
  assert.equal(orderGroup("Rejected"), "REJECTED");
  assert.equal(orderGroup("Cancelled"), "CANCELLED");
  assert.equal(orderGroup("weird"), "OTHER");
  assert.equal(orderGroup(null), "OTHER");
});

test("portfolio: weights over priced value, best/worst, order counts from executed orders only", async () => {
  const db = fakeDb({
    managed_holdings: [
      { symbol: "AAA", quantity: 10, price: 100 },
      { symbol: "BBB", quantity: 10, price: 100 },
      { symbol: "CCC", quantity: 1, price: 50 },
    ],
    nse_bhav_latest: [
      { SYMBOL: "AAA", SERIES: "EQ", CLOSE: 150, TIMESTAMP: "2026-12-18" },
      { SYMBOL: "BBB", SERIES: "EQ", CLOSE: 50, TIMESTAMP: "2026-12-18" },
    ],
    order_book: [
      { stockCode: "AAA", Date: "2026-11-01T04:00:00.000Z", TradeDate: new Date(2026, 10, 1).toISOString(), Status: "Complete" },
      { stockCode: "AAA", Date: "2026-11-02T04:00:00.000Z", TradeDate: null, Status: "Accepted" },
      { stockCode: "BBB", Date: "2026-11-03T04:00:00.000Z", TradeDate: null, Status: "Rejected" },
    ],
  });
  const p = await service(db).portfolio("ACC1");
  const byS = Object.fromEntries(p.holdings.data.items.map((i) => [i.symbol, i]));
  assert.equal(byS.AAA.weight, 75); // 1500 of 2000
  assert.equal(byS.BBB.weight, 25);
  assert.equal(byS.CCC.weight, null, "unpriced holding has no weight");
  assert.equal(byS.AAA.orders, 1, "accepted order is not counted as executed");
  assert.equal(byS.BBB.orders, 0);
  assert.equal(byS.AAA.firstBought, "2026-11-01", "DATE column read back as the calendar day");
  assert.deepEqual(p.allocation.data.best, { symbol: "AAA", pnlPct: 50 });
  assert.deepEqual(p.allocation.data.worst, { symbol: "BBB", pnlPct: -50 });
  assert.equal(p.allocation.data.gainers, 1);
  assert.equal(p.allocation.data.losers, 1);
  for (const c of db.calls) assert.equal(c.params[0] === "ACC1" || Array.isArray(c.params[0]), true);
});

test("portfolio: a failed holdings query is reported, not shown as empty", async () => {
  const db = fakeDb({}, { fail: ["managed_holdings"] });
  const p = await service(db).portfolio("ACC1");
  assert.equal(p.holdings.ok, false);
  assert.equal(p.allocation.ok, false);
});

test("orders: grouping, executed price only when complete, search, counts and totals", async () => {
  const db = fakeDb({
    order_book: [
      { tradeOrderID: 3, Date: "2026-12-19T09:32:00.000Z", stockCode: "LT", stockName: "Larsen & Toubro", Quantity: "5.0000", Side: "Buy", limitPrice: "4290.00", trxnPrice: "4285.00", Status: "Accepted" },
      { tradeOrderID: 2, Date: "2026-12-17T04:01:00.000Z", stockCode: "TMPV", Quantity: "50", Side: "Buy", limitPrice: "252.00", Status: "Rejected" },
      { tradeOrderID: 1, Date: "2026-11-03T04:42:00.000Z", TradeDate: new Date(2026, 10, 3).toISOString(), stockCode: "RELIANCE", stockName: "Reliance Industries", Quantity: "40", Side: "Buy", limitPrice: "1199.00", trxnPrice: "1198.40", grossValue: "47936.00", Brokerage: "20", STT: "47.94", Status: "Complete" },
    ],
  });
  const svc = service(db);
  const all = await svc.orders("ACC1", {});
  assert.deepEqual(all.counts, { ALL: 3, COMPLETE: 1, OPEN: 1, REJECTED: 1, CANCELLED: 0, OTHER: 0 });
  const lt = all.items.find((o) => o.symbol === "LT");
  assert.equal(lt.group, "OPEN");
  assert.equal(lt.executedPrice, null, "an accepted order has no executed price");
  assert.equal(lt.value, 21450);
  const rel = all.items.find((o) => o.symbol === "RELIANCE");
  assert.equal(rel.tradeDate, "2026-11-03");
  assert.equal(rel.executedPrice, 1198.4);
  assert.equal(rel.charges.total, 67.94);
  assert.deepEqual(all.totals, { bought: 47936, sold: 0, charges: 67.94 });

  const open = await svc.orders("ACC1", { status: "open" });
  assert.deepEqual(open.items.map((o) => o.symbol), ["LT"]);
  const search = await svc.orders("ACC1", { q: "larsen" });
  assert.deepEqual(search.items.map((o) => o.symbol), ["LT"]);
  assert.equal(search.counts.ALL, 1);
});

test("orders: dates are validated and passed as parameters for this account only", async () => {
  const db = fakeDb({ order_book: [] });
  const svc = service(db);
  await svc.orders("ACC1", { from: "2026-12-01", to: "2026-12-31" });
  const c = db.calls[0];
  assert.deepEqual(c.params.slice(0, 3), ["ACC1", "2026-12-01 00:00:00", "2026-12-31 23:59:59"]);
  await assert.rejects(svc.orders("ACC1", { from: "1 Dec" }), /from must be a date/);
  await assert.rejects(svc.orders("ACC1", { from: "2026-12-31", to: "2026-12-01" }), /after/);
  await assert.rejects(svc.orders("ACC1", { status: "FILLED; DROP" }), /Unknown status/);
});

test("funds: withdrawable is the balance minus pending withdrawals; bank account is masked", async () => {
  const db = fakeDb({
    frontend_cash: [{ id: 2, REMARKS: "after buys", BALANCE: "55145.25" }],
    frontend_payinout: [
      { request_id: 2, request_type: "payout", account_number: "SAMPLE-XXXX1234", amount: 10000, status: "Pending" },
      { request_id: 1, request_type: "payin", account_number: "SAMPLE-XXXX1234", amount: 360000, UTR_number: "U1", status: "Approved" },
    ],
  });
  const f = await service(db).funds("ACC1");
  assert.equal(f.withdraw.available, 45145.25);
  assert.equal(f.withdraw.pending, 10000);
  assert.equal(f.withdraw.bankAccount, "•••• 1234");
  assert.equal(f.requests.data[0].type, "PAYOUT");
  assert.equal(f.requests.data[1].group, "APPROVED");
});

const cashTables = () => ({
  frontend_cash: [{ id: 2, BALANCE: "55145.25" }],
  frontend_payinout: [{ request_id: 2, request_type: "payout", account_number: "ACCT9876", amount: 10000, status: "Pending" }],
  swiftfolios_customer_accounts: [{ customer_id: "CUST1" }],
});

test("fund request: input is validated before anything is written", async () => {
  const db = fakeDb(cashTables());
  const svc = service(db);
  await assert.rejects(svc.requestFunds("ACC1", { type: "transfer", amount: 500 }), /payin/);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: "abc", utr: "UTR123456" }), /amount/);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: "10.555", utr: "UTR123456" }), /2 decimals/);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: 50, utr: "UTR123456" }), /minimum/);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: 500, utr: "" }), /UTR/);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: 500, utr: "bad utr!" }), /UTR/);
  assert.equal(db.inserts.length, 0);
  assert.equal(db.transactions, 0);
});

test("fund request: add funds records a Pending payin for the logged-in account; a reused UTR is refused", async () => {
  const db = fakeDb(cashTables(), { utrTaken: ["USEDUTR1"] });
  const svc = service(db);
  const r = await svc.requestFunds("ACC1", { type: "payin", amount: "2500.50", utr: "abc123xyz", account_code: "SOMEONE_ELSE" });
  assert.equal(r.status, "Pending");
  assert.equal(r.utr, "ABC123XYZ");
  const ins = db.inserts[0];
  assert.match(ins.sql, /'Pending'/);
  assert.deepEqual(ins.params.slice(1), ["CUST1", "ACC1", "payin", "ACCT9876", 2500.5, "ABC123XYZ"]);

  await assert.rejects(svc.requestFunds("ACC1", { type: "payin", amount: 500, utr: "USEDUTR1" }), /already exists/);
  assert.equal(db.inserts.length, 1);
});

test("fund request: a withdrawal can't exceed the balance minus pending withdrawals", async () => {
  const db = fakeDb(cashTables());
  const svc = service(db);
  await assert.rejects(svc.requestFunds("ACC1", { type: "payout", amount: "45145.26" }), /up to ₹45,145.25/);
  assert.equal(db.inserts.length, 0);
  const r = await svc.requestFunds("ACC1", { type: "payout", amount: "45145.25" });
  assert.equal(r.bankAccount, "•••• 9876");
  assert.deepEqual(db.inserts[0].params.slice(2, 6), ["ACC1", "payout", "ACCT9876", 45145.25]);
  assert.ok(db.calls.some((c) => /FOR UPDATE/.test(c.sql)), "requests are locked while checking");
});

test("fund request: no withdrawal without a bank account or a recorded balance", async () => {
  const noBank = fakeDb({ frontend_cash: [{ id: 1, BALANCE: 1000 }], frontend_payinout: [] });
  await assert.rejects(service(noBank).requestFunds("ACC1", { type: "payout", amount: 500 }), /No bank account/);
  const noCash = fakeDb({ frontend_cash: [], frontend_payinout: [{ request_id: 1, request_type: "payin", account_number: "A1234", amount: 1, status: "Approved" }] });
  await assert.rejects(service(noCash).requestFunds("ACC1", { type: "payout", amount: 500 }), /No cash balance/);
});

test("mutual funds: units and cost from allotted orders only, redemptions at average cost, SIPs grouped", async () => {
  const rows = [
    { id: 1, input_date: "2026-09-05", scheme_code: "FLEXI", folio_no: "F1", type: "SIP", tran_type: "Purchase", amount: 5000, units: 50, tran_nav: 100, status: "Allotted", transaction_date: "2026-09-05" },
    { id: 2, input_date: "2026-10-05", scheme_code: "FLEXI", folio_no: "F1", type: "SIP", tran_type: "Purchase", amount: 5000, units: 40, tran_nav: 125, status: "Allotted", transaction_date: "2026-10-05" },
    { id: 3, input_date: "2026-11-05", scheme_code: "FLEXI", folio_no: "F1", type: "SIP", tran_type: "Purchase", amount: 5000, units: null, tran_nav: null, status: "Pending", transaction_date: null },
    { id: 4, input_date: "2026-11-10", scheme_code: "FLEXI", folio_no: "F1", type: "LUMPSUM", tran_type: "Redemption", amount: 3000, units: 18, tran_nav: 130, status: "Allotted", transaction_date: "2026-11-10" },
    { id: 5, input_date: "2026-11-12", isin: "INF000X", scheme_code: "DEBT", folio_no: "F2", type: "LUMPSUM", tran_type: "Purchase", amount: 1000, units: 10, tran_nav: 100, status: "Rejected", transaction_date: null },
  ];
  const db = fakeDb({ mf_orderbook: rows, mf_master_product: [{ SCHEME_CODE: "FLEXI", SCHEME_NAME: "Sample Flexi Cap Fund" }] });
  const mf = await service(db).mutualFunds("ACC1");

  assert.equal(mf.holdings.items.length, 1, "rejected order adds no holding");
  const h = mf.holdings.items[0];
  assert.equal(h.name, "Sample Flexi Cap Fund");
  assert.equal(h.units, 72); // 50 + 40 - 18
  assert.equal(h.invested, 8000); // 10000 cost, 18 units out at avg 111.11 => 8000
  assert.equal(h.avgNav, 111.1111);
  assert.equal(h.value, null, "no NAV on file, so no value");
  assert.equal(mf.holdings.totals.value, null);
  assert.equal(mf.sources.navDated, false);

  assert.equal(mf.sips.length, 1);
  assert.deepEqual(
    { amount: mf.sips[0].amount, allotted: mf.sips[0].allotted, pending: mf.sips[0].pending, invested: mf.sips[0].invested },
    { amount: 5000, allotted: 2, pending: 1, invested: 10000 }
  );
  assert.equal(mf.orders[0].id, 5, "orders newest first");
  assert.equal(mf.orders[0].group, "FAILED");
});

test("mutual funds: values a holding only when a NAV is on file", async () => {
  const db = fakeDb({
    mf_orderbook: [{ id: 1, isin: "INF123", scheme_code: "X", type: "LUMPSUM", tran_type: "Purchase", amount: 1000, units: 10, tran_nav: 100, status: "Allotted" }],
    mf_master_nav_price: [{ isin: "INF123", price: 110 }],
  });
  const mf = await service(db).mutualFunds("ACC1");
  assert.equal(mf.holdings.items[0].value, 1100);
  assert.equal(mf.holdings.items[0].pnl, 100);
  assert.equal(mf.holdings.totals.value, 1100);
});
