const test = require("node:test");
const assert = require("node:assert/strict");
const { parseAmfiNav, amfiDate, toAmfiDate, historyUrl, AmfiNavError } = require("../api/MarketData/AmfiNav");

// Shaped like AMFI's NAVAll.txt (CRLF, blank lines, section and fund house lines).
const LATEST = [
  "Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Plan;Option;Net Asset Value;Date",
  " ",
  "Open Ended Schemes(Equity Scheme - Large Cap Fund)",
  " ",
  "Axis Mutual Fund",
  " ",
  "120465;INF846K01DP8;-;Axis Large Cap Fund;Direct Plan;Growth;68.1200;21-Dec-2026",
  "120466;INF846K01DQ6;INF846K01DR4;Axis Large Cap Fund;Direct Plan;IDCW;24.5000;21-Dec-2026",
  "120467;-;-;Axis Old Fund;Regular Plan;Growth;0.0000;21-Dec-2026",
  " ",
  "Close Ended Schemes(Income)",
  " ",
  "HDFC Mutual Fund",
  "101234;INF179K01AB1;;HDFC FMP 1100D;;;10.5000;02-Jul-2018",
  "abc;bad row",
  "",
].join("\r\n");

const HISTORY = [
  "Scheme Code;Scheme Name;Plan;Option;ISIN Div Payout/ISIN Growth;ISIN Div Reinvestment;Net Asset Value;Date",
  "",
  "Open Ended Schemes ( Equity Scheme - Multi Cap Fund )",
  "",
  "",
  "Aditya Birla Sun Life Mutual Fund",
  "148921;Aditya Birla Sun Life Multi-Cap Fund;Direct Plan;GROWTH;INF209KB1Y49;;23.40;16-Dec-2026",
  "148921;Aditya Birla Sun Life Multi-Cap Fund;Direct Plan;GROWTH;INF209KB1Y49;;23.54;17-Dec-2026",
].join("\r\n");

test("reads the latest-NAV file with sections, fund houses and dates", () => {
  const p = parseAmfiNav(LATEST);
  assert.equal(p.format, "latest");
  assert.equal(p.rows.length, 3);
  assert.equal(p.skipped, 2); // zero NAV, malformed row
  assert.deepEqual(p.rows[0], {
    code: "120465",
    name: "Axis Large Cap Fund",
    plan: "Direct Plan",
    option: "Growth",
    isinGrowth: "INF846K01DP8",
    isinReinvest: null,
    nav: 68.12,
    date: "2026-12-21",
    fundHouse: "Axis Mutual Fund",
    schemeType: "Open Ended",
    category: "Equity Scheme - Large Cap Fund",
  });
  assert.equal(p.rows[1].isinReinvest, "INF846K01DR4");
  // Old NAVs keep their own date; empty plan/option become null.
  assert.equal(p.rows[2].date, "2018-07-02");
  assert.equal(p.rows[2].plan, null);
  assert.equal(p.rows[2].fundHouse, "HDFC Mutual Fund");
  assert.equal(p.rows[2].schemeType, "Close Ended");
  assert.equal(p.rows[2].category, "Income");
  assert.equal(p.firstDate, "2018-07-02");
  assert.equal(p.lastDate, "2026-12-21");
});

test("reads the history report's different column order", () => {
  const p = parseAmfiNav(HISTORY);
  assert.equal(p.format, "history");
  assert.equal(p.rows.length, 2);
  assert.equal(p.rows[0].name, "Aditya Birla Sun Life Multi-Cap Fund");
  assert.equal(p.rows[0].isinGrowth, "INF209KB1Y49");
  assert.equal(p.rows[1].nav, 23.54);
  assert.equal(p.rows[1].date, "2026-12-17");
  assert.equal(p.rows[0].category, "Equity Scheme - Multi Cap Fund");
});

test("refuses files that aren't AMFI NAV files", () => {
  assert.throws(() => parseAmfiNav("<html>Document Moved</html>"), AmfiNavError);
  assert.throws(() => parseAmfiNav("Scheme Code;Foo;Bar\n1;2;3"), /Missing column/);
});

test("dates", () => {
  assert.equal(amfiDate("21-Dec-2026"), "2026-12-21");
  assert.equal(amfiDate("1-jan-2026"), "2026-01-01");
  assert.equal(amfiDate("31-Feb-2026"), null);
  assert.equal(amfiDate("2026-12-21"), null);
  assert.equal(toAmfiDate("2026-12-05"), "05-Dec-2026");
  assert.throws(() => toAmfiDate("05-12-2026"), AmfiNavError);
  assert.equal(historyUrl("2026-11-01", "2026-11-30"), "https://portal.amfiindia.com/DownloadNAVHistoryReport_Po.aspx?frmdt=01-Nov-2026&todt=30-Nov-2026");
});
