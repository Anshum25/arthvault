const test = require("node:test");
const assert = require("node:assert/strict");
const { createMfWatchlistService, performance, sparkline, shiftIso, LIMITS } = require("../api/Account/MfWatchlist");

test("period start dates follow the calendar", () => {
  assert.equal(shiftIso("2026-12-21", { days: 7 }), "2026-12-14");
  assert.equal(shiftIso("2026-12-21", { months: 1 }), "2026-11-21");
  assert.equal(shiftIso("2026-03-31", { months: 1 }), "2026-02-28");
  assert.equal(shiftIso("2026-12-21", { months: 12 }), "2025-12-21");
});

test("returns use stored NAVs only and stay empty when there is a gap", () => {
  const series = [
    { date: "2025-12-19", nav: 80 }, // 1Y base: last NAV on or before 2025-12-21
    { date: "2026-09-21", nav: 90 }, // 3M base
    { date: "2026-11-20", nav: 95 }, // 1M base (2026-11-21 falls on a Saturday-like gap)
    { date: "2026-12-14", nav: 98 }, // 1W base
    { date: "2026-12-18", nav: 99 },
    { date: "2026-12-21", nav: 100 },
  ];
  const p = performance(series);
  assert.equal(p.change, 1);
  assert.equal(p.changePct, 1.01);
  assert.equal(p.previousDate, "2026-12-18");
  assert.equal(p.returns["1W"], 2.04);
  assert.equal(p.returns["1M"], 5.26);
  assert.equal(p.returns["3M"], 11.11);
  assert.equal(p.returns["6M"], null); // nearest NAV before 2026-06-21 is 2025-12-19: far too old
  assert.equal(p.returns["1Y"], 25);

  // Only one NAV: nothing to compare with.
  const one = performance([{ date: "2026-12-21", nav: 10 }]);
  assert.equal(one.change, null);
  assert.deepEqual(one.returns, { "1W": null, "1M": null, "3M": null, "6M": null, "1Y": null });
  // The previous NAV is more than 7 days older: no day change.
  assert.equal(performance([{ date: "2026-11-01", nav: 9 }, { date: "2026-12-21", nav: 10 }]).change, null);
});

test("sparkline keeps the last ~3 months and the latest NAV", () => {
  const series = Array.from({ length: 200 }, (_, i) => ({ date: shiftIso("2026-12-21", { days: 199 - i }), nav: i + 1 }));
  const s = sparkline(series, 10);
  assert.equal(s.length, 10);
  assert.equal(s[9], 200);
  assert.ok(s[0] >= 200 - 92);
});

// DATE columns arrive from ExecuteQuery as the UTC form of local midnight.
const day = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toISOString();
};

// Tiny fake for the statements MfWatchlist.js issues.
function fake() {
  const db = {
    schemes: [
      { amfi_code: "120465", scheme_name: "Axis Large Cap Fund", plan: "Direct Plan", scheme_option: "Growth", fund_house: "Axis Mutual Fund", scheme_type: "Open Ended", category: "Equity Scheme - Large Cap Fund", isin_growth: "INF846K01DP8", isin_reinvest: null, latest_nav: "100.0000", latest_nav_date: day("2026-12-21") },
      { amfi_code: "101234", scheme_name: "Old FMP", plan: null, scheme_option: null, fund_house: "HDFC Mutual Fund", scheme_type: "Close Ended", category: "Income", isin_growth: null, isin_reinvest: null, latest_nav: "10.5000", latest_nav_date: day("2018-07-02") },
    ],
    history: [
      { amfi_code: "120465", nav_date: day("2026-12-18"), nav: "99.0000" },
      { amfi_code: "120465", nav_date: day("2026-12-21"), nav: "100.0000" },
    ],
    watch: [],
    seq: 0,
    lastSql: null,
  };
  async function query(sql, p = []) {
    const s = sql.replace(/\s+/g, " ").trim();
    db.lastSql = { s, p };
    if (/^SELECT MAX\(latest_nav_date\)/.test(s)) return [{ d: day("2026-12-21") }];
    if (/^SELECT W.amfi_code, W.created_at/.test(s))
      return db.watch
        .filter((w) => w.account_code === p[0])
        .map((w) => ({ ...(db.schemes.find((x) => x.amfi_code === w.amfi_code) || {}), amfi_code: w.amfi_code, created_at: w.created_at }));
    if (/^SELECT amfi_code, nav_date, nav FROM mf_nav_history/.test(s)) return db.history.filter((h) => p[0].includes(h.amfi_code));
    if (/^SELECT amfi_code, isin_growth FROM mf_schemes/.test(s)) return db.schemes.filter((x) => x.amfi_code === p[0]);
    if (/^SELECT COUNT\(\*\) AS n FROM frontend_mf_watchlist/.test(s)) return [{ n: db.watch.filter((w) => w.account_code === p[0]).length }];
    if (/^INSERT IGNORE INTO frontend_mf_watchlist/.test(s)) {
      if (!db.watch.some((w) => w.account_code === p[0] && w.amfi_code === p[1])) db.watch.push({ id: ++db.seq, account_code: p[0], amfi_code: p[1], created_at: p[3] });
      return { affectedRows: 1 };
    }
    if (/^DELETE FROM frontend_mf_watchlist/.test(s)) {
      db.watch = db.watch.filter((w) => !(w.account_code === p[0] && w.amfi_code === p[1]));
      return { affectedRows: 1 };
    }
    if (/^SELECT S.amfi_code, S.scheme_name/.test(s)) return [];
    throw new Error(`unexpected SQL: ${s}`);
  }
  return { db, query };
}

test("add, list with dated NAVs and stale flag, remove; per account", async () => {
  const { db, query } = fake();
  const svc = createMfWatchlistService({ query, now: () => new Date("2026-12-21T10:00:00Z") });
  await svc.add("ME", { code: "120465" });
  await svc.add("ME", { code: "120465" }); // no duplicate
  const res = await svc.add("ME", { code: "101234" });
  assert.equal(res.items.length, 2);
  assert.equal(res.marketDate, "2026-12-21");
  const [axis, old] = res.items;
  assert.equal(axis.nav, 100);
  assert.equal(axis.navDate, "2026-12-21");
  assert.equal(axis.changePct, 1.01);
  assert.equal(axis.stale, false);
  assert.equal(old.navDate, "2018-07-02");
  assert.equal(old.stale, true);
  assert.equal(old.change, null);

  assert.equal((await svc.list("OTHER")).items.length, 0);
  await assert.rejects(svc.add("ME", { code: "999" }), (e) => e.status === 404);
  await assert.rejects(svc.add("ME", { code: "1; DROP" }), (e) => e.status === 400);
  assert.equal((await svc.remove("ME", "101234")).items.length, 1);

  db.watch = Array.from({ length: LIMITS.items }, (_, i) => ({ id: i, account_code: "FULL", amfi_code: String(i), created_at: null }));
  await assert.rejects(svc.add("FULL", { code: "120465" }), (e) => e.status === 409);
});

test("search checks its input and escapes LIKE wildcards", async () => {
  const { db, query } = fake();
  const svc = createMfWatchlistService({ query });
  await assert.rejects(svc.search("ME", { q: "ax" }), (e) => e.status === 400);
  await svc.search("ME", { q: "100% axis_", plan: "direct" });
  assert.ok(db.lastSql.p.includes("%100\\%%"));
  assert.ok(db.lastSql.p.includes("%axis\\_%"));
  assert.ok(db.lastSql.p.includes("direct%"));
  assert.equal(db.lastSql.p[0], "ME");
  await svc.search("ME", { q: "120465" });
  assert.match(db.lastSql.s, /S.amfi_code = \?/);
});
