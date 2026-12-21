// AMFI mutual fund NAVs -> mf_schemes (one row per scheme, with its latest NAV) and
// mf_nav_history (one row per scheme per NAV date).
//
// Reads both files AMFI publishes (semicolon separated, with section lines between the rows):
//   - Latest NAVs, NAVAll.txt:
//       Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Plan;Option;Net Asset Value;Date
//   - NAV history report (a date range):
//       Scheme Code;Scheme Name;Plan;Option;ISIN Div Payout/ISIN Growth;ISIN Div Reinvestment;Net Asset Value;Date
// Columns are found by their header names, so either order works. Lines like
// "Open Ended Schemes(Equity Scheme - Large Cap Fund)" set the type and category of the rows below
// them, and a line with only a name (e.g. "Axis Mutual Fund") sets the fund house.
//
// Each NAV keeps its own date: AMFI's latest file also lists schemes whose last NAV is years old.

const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const ISIN = /^IN[A-Z0-9]{10}$/;
const CODE = /^\d{1,10}$/;

class AmfiNavError extends Error {}

// "21-Dec-2026" -> "2026-12-21"
function amfiDate(s) {
  const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(String(s || "").trim());
  if (!m) return null;
  const month = MONTHS[m[2].toUpperCase()];
  const day = Number(m[1]);
  if (!month || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(Number(m[3]), month - 1, day));
  if (d.getUTCDate() !== day) return null;
  return `${m[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// "2026-12-21" -> "21-Dec-2026" (AMFI's URL date format)
function toAmfiDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) throw new AmfiNavError("Dates must be YYYY-MM-DD");
  const name = Object.keys(MONTHS).find((k) => MONTHS[k] === Number(m[2]));
  if (!name) throw new AmfiNavError("Dates must be YYYY-MM-DD");
  return `${m[3]}-${name[0]}${name.slice(1).toLowerCase()}-${m[1]}`;
}

const tidy = (s, max) => String(s || "").replace(/\s+/g, " ").trim().slice(0, max);
const isin = (s) => {
  const v = String(s || "").trim().toUpperCase();
  return ISIN.test(v) ? v : null;
};

const HEADERS = {
  code: /^scheme code$/i,
  name: /^scheme name$/i,
  plan: /^plan$/i,
  option: /^option$/i,
  isinGrowth: /^isin div payout\s*\/\s*isin growth$/i,
  isinReinvest: /^isin div reinvestment$/i,
  nav: /^net asset value$/i,
  date: /^date$/i,
};

function parseAmfiNav(input) {
  const text = String(input || "").replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/);
  const headerAt = lines.findIndex((l) => /^\s*scheme code\s*;/i.test(l));
  if (headerAt < 0) throw new AmfiNavError("This doesn't look like an AMFI NAV file (no 'Scheme Code' header)");
  const cols = lines[headerAt].split(";").map((c) => c.trim());
  const at = {};
  for (const [key, re] of Object.entries(HEADERS)) {
    at[key] = cols.findIndex((c) => re.test(c));
  }
  const missing = ["code", "name", "nav", "date"].filter((k) => at[k] < 0);
  if (missing.length) throw new AmfiNavError(`Missing column(s): ${missing.join(", ")}`);
  const format = at.code === 0 && at.name === 1 ? "history" : "latest";

  const rows = [];
  let skipped = 0;
  let schemeType = null;
  let category = null;
  let fundHouse = null;
  for (let i = headerAt + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (!line.includes(";")) {
      const section = /^(.*?schemes?)\s*\(\s*(.*?)\s*\)\s*$/i.exec(line);
      if (section) {
        schemeType = tidy(section[1].replace(/\s*schemes?$/i, ""), 40) || null;
        category = tidy(section[2], 150) || null;
      } else {
        fundHouse = tidy(line, 150);
      }
      continue;
    }
    const f = line.split(";");
    const code = (f[at.code] || "").trim();
    const nav = Number((f[at.nav] || "").trim());
    const date = amfiDate(f[at.date]);
    const name = tidy(f[at.name], 300);
    if (!CODE.test(code) || !name || !date || !Number.isFinite(nav) || nav <= 0 || nav > 1e8) {
      skipped += 1;
      continue;
    }
    rows.push({
      code,
      name,
      plan: at.plan >= 0 ? tidy(f[at.plan], 64) || null : null,
      option: at.option >= 0 ? tidy(f[at.option], 100) || null : null,
      isinGrowth: at.isinGrowth >= 0 ? isin(f[at.isinGrowth]) : null,
      isinReinvest: at.isinReinvest >= 0 ? isin(f[at.isinReinvest]) : null,
      nav,
      date,
      fundHouse,
      schemeType,
      category,
    });
  }
  const dates = rows.map((r) => r.date).sort();
  return { format, rows, skipped, firstDate: dates[0] || null, lastDate: dates[dates.length - 1] || null };
}

const LATEST_URL = "https://portal.amfiindia.com/spages/NAVAll.txt";
function historyUrl(fromIso, toIso) {
  return `https://portal.amfiindia.com/DownloadNAVHistoryReport_Po.aspx?frmdt=${toAmfiDate(fromIso)}&todt=${toAmfiDate(toIso)}`;
}

// --- database --------------------------------------------------------------------------------

// Saves every NAV into mf_nav_history. Scheme details are saved from the latest-NAV file only
// (history rows add a scheme only if it isn't known yet). A scheme's latest NAV never moves back
// to an older date.
async function saveNavs(pool, parsed, { minRows = 1, batchSize = 1000, now = new Date() } = {}) {
  if (parsed.rows.length < minRows) {
    throw new AmfiNavError(`Only ${parsed.rows.length} rows (minimum ${minRows}); the file looks incomplete. Use --min-rows to override.`);
  }
  const db = await new Promise((resolve, reject) => pool.getConnection((err, c) => (err ? reject(err) : resolve(c))));
  const run = (sql, params) => new Promise((resolve, reject) => db.query(sql, params, (err, r) => (err ? reject(err) : resolve(r))));
  const updateDetails = parsed.format === "latest";
  try {
    await new Promise((resolve, reject) => db.beginTransaction((err) => (err ? reject(err) : resolve())));
    let navRows = 0;
    for (let i = 0; i < parsed.rows.length; i += batchSize) {
      const chunk = parsed.rows.slice(i, i + batchSize);
      await run(
        `INSERT INTO mf_schemes (amfi_code, scheme_name, plan, scheme_option, fund_house, scheme_type, category, isin_growth, isin_reinvest, latest_nav, latest_nav_date, updated_at)
         VALUES ?
         ON DUPLICATE KEY UPDATE
           ${
             updateDetails
               ? `scheme_name = VALUES(scheme_name), plan = VALUES(plan), scheme_option = VALUES(scheme_option), fund_house = VALUES(fund_house),
           scheme_type = VALUES(scheme_type), category = VALUES(category), isin_growth = VALUES(isin_growth), isin_reinvest = VALUES(isin_reinvest),`
               : ""
           }
           latest_nav = IF(latest_nav_date IS NULL OR VALUES(latest_nav_date) >= latest_nav_date, VALUES(latest_nav), latest_nav),
           latest_nav_date = IF(latest_nav_date IS NULL OR VALUES(latest_nav_date) >= latest_nav_date, VALUES(latest_nav_date), latest_nav_date),
           updated_at = VALUES(updated_at)`,
        [chunk.map((r) => [r.code, r.name, r.plan, r.option, r.fundHouse, r.schemeType, r.category, r.isinGrowth, r.isinReinvest, r.nav, r.date, now])]
      );
      await run("INSERT INTO mf_nav_history (amfi_code, nav_date, nav) VALUES ? ON DUPLICATE KEY UPDATE nav = VALUES(nav)", [
        chunk.map((r) => [r.code, r.date, r.nav]),
      ]);
      navRows += chunk.length;
    }
    await new Promise((resolve, reject) => db.commit((err) => (err ? reject(err) : resolve())));
    return { saved: navRows, firstDate: parsed.firstDate, lastDate: parsed.lastDate };
  } catch (err) {
    await new Promise((resolve) => db.rollback(() => resolve()));
    throw err;
  } finally {
    db.release();
  }
}

module.exports = { AmfiNavError, amfiDate, toAmfiDate, parseAmfiNav, LATEST_URL, historyUrl, saveNavs };
