// MF Watchlist (rebuilt): follow mutual fund schemes with their latest NAVs from AMFI.
//
// - Every NAV is shown with its own date. A scheme whose NAV is more than 7 days older than the
//   newest NAV in the data is marked stale (it may be closed, matured or suspended).
// - Day change and 1W/1M/3M/6M/1Y returns are worked out only from NAVs actually stored in
//   mf_nav_history. If there is no NAV within 7 days before the start of a period, that return is
//   left empty: nothing is estimated.
// - The list belongs to the logged-in account only.

const { isoDay } = require("../Dashboard/DashboardService");

const LIMITS = { items: 50, results: 25, qMin: 3, qMax: 60 };
const DAY = 24 * 60 * 60 * 1000;
const PERIODS = [
  { key: "1W", days: 7 },
  { key: "1M", months: 1 },
  { key: "3M", months: 3 },
  { key: "6M", months: 6 },
  { key: "1Y", months: 12 },
];
const STALE_DAYS = 7;
const SPARK_DAYS = 92;

class WatchlistError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
const dayDiff = (a, b) => Math.round((ms(a) - ms(b)) / DAY);
const r2 = (n) => (n === null || n === undefined ? null : Math.round(n * 100) / 100);
const r4 = (n) => (n === null || n === undefined ? null : Math.round(n * 10000) / 10000);

function shiftIso(iso, { days = 0, months = 0 }) {
  const d = new Date(ms(iso));
  if (months) {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - months);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
  }
  return new Date(d.getTime() - days * DAY).toISOString().slice(0, 10);
}

// series: [{ date, nav }] ascending, ending at the latest NAV.
function performance(series) {
  if (!series.length) return { change: null, changePct: null, previousDate: null, returns: {} };
  const last = series[series.length - 1];
  const prev = series.length > 1 ? series[series.length - 2] : null;
  const usablePrev = prev && dayDiff(last.date, prev.date) <= STALE_DAYS ? prev : null;
  const returns = {};
  for (const p of PERIODS) {
    const target = shiftIso(last.date, p);
    let base = null;
    for (let i = series.length - 1; i >= 0; i--) {
      if (series[i].date <= target) {
        base = series[i];
        break;
      }
    }
    returns[p.key] = base && dayDiff(target, base.date) <= STALE_DAYS ? r2((last.nav / base.nav - 1) * 100) : null;
  }
  return {
    change: usablePrev ? r4(last.nav - usablePrev.nav) : null,
    changePct: usablePrev ? r2((last.nav / usablePrev.nav - 1) * 100) : null,
    previousDate: usablePrev ? usablePrev.date : null,
    returns,
  };
}

// At most `points` evenly spaced NAVs from the last SPARK_DAYS, always keeping the latest.
function sparkline(series, points = 60) {
  if (!series.length) return [];
  const from = shiftIso(series[series.length - 1].date, { days: SPARK_DAYS });
  const recent = series.filter((s) => s.date >= from);
  if (recent.length <= points) return recent.map((s) => s.nav);
  const step = (recent.length - 1) / (points - 1);
  return Array.from({ length: points }, (_, i) => recent[Math.round(i * step)].nav);
}

const likeEscape = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

function createMfWatchlistService({ query, now = () => new Date() }) {
  async function newestNavDate() {
    const [row] = await query("SELECT MAX(latest_nav_date) AS d FROM mf_schemes", []);
    return row && row.d ? isoDay(row.d) : null;
  }

  async function list(account) {
    const [rows, marketDate] = await Promise.all([
      query(
        `SELECT W.amfi_code, W.created_at, S.scheme_name, S.plan, S.scheme_option, S.fund_house, S.scheme_type, S.category,
                S.isin_growth, S.latest_nav, S.latest_nav_date
           FROM frontend_mf_watchlist W
           LEFT JOIN mf_schemes S ON S.amfi_code = W.amfi_code
          WHERE W.account_code = ? AND W.amfi_code IS NOT NULL
          ORDER BY W.created_at ASC, W.id ASC`,
        [account]
      ),
      newestNavDate(),
    ]);
    const codes = rows.map((r) => r.amfi_code);
    const history = new Map(codes.map((c) => [c, []]));
    if (codes.length && marketDate) {
      const since = shiftIso(marketDate, { months: 12, days: STALE_DAYS + 7 });
      const navs = await query(
        "SELECT amfi_code, nav_date, nav FROM mf_nav_history WHERE amfi_code IN (?) AND nav_date >= ? ORDER BY amfi_code ASC, nav_date ASC",
        [codes, since]
      );
      navs.forEach((n) => history.get(n.amfi_code) && history.get(n.amfi_code).push({ date: isoDay(n.nav_date), nav: Number(n.nav) }));
    }

    const items = rows.map((r) => {
      if (!r.scheme_name) return { code: r.amfi_code, missing: true, name: null };
      const latest = { date: isoDay(r.latest_nav_date), nav: r.latest_nav === null ? null : Number(r.latest_nav) };
      let series = (history.get(r.amfi_code) || []).filter((s) => !latest.date || s.date <= latest.date);
      if (latest.date && latest.nav !== null && (!series.length || series[series.length - 1].date !== latest.date)) series = [...series, latest];
      return {
        code: r.amfi_code,
        name: r.scheme_name,
        plan: r.plan,
        option: r.scheme_option,
        fundHouse: r.fund_house,
        type: r.scheme_type,
        category: r.category,
        isin: r.isin_growth,
        nav: latest.nav,
        navDate: latest.date,
        stale: Boolean(latest.date && marketDate && dayDiff(marketDate, latest.date) > STALE_DAYS),
        historyFrom: series.length ? series[0].date : null,
        ...performance(series),
        spark: sparkline(series),
        addedAt: r.created_at,
      };
    });
    return { items, marketDate, periods: PERIODS.map((p) => p.key), limits: { items: LIMITS.items } };
  }

  async function search(account, params) {
    const q = String((params && params.q) || "").replace(/\s+/g, " ").trim();
    if (q.length < LIMITS.qMin || q.length > LIMITS.qMax) throw new WatchlistError(`Search with ${LIMITS.qMin} to ${LIMITS.qMax} characters`);
    const plan = String((params && params.plan) || "").toLowerCase();
    const marketDate = await newestNavDate();
    if (!marketDate) return { results: [], marketDate: null };

    const where = ["S.latest_nav_date >= ?"];
    const args = [shiftIso(marketDate, { days: 30 })];
    if (/^\d{1,10}$/.test(q)) {
      where.push("S.amfi_code = ?");
      args.push(q);
    } else if (/^IN[A-Z0-9]{10}$/i.test(q)) {
      where.push("(S.isin_growth = ? OR S.isin_reinvest = ?)");
      args.push(q.toUpperCase(), q.toUpperCase());
    } else {
      q.split(" ")
        .slice(0, 6)
        .forEach((t) => {
          where.push("CONCAT_WS(' ', S.scheme_name, S.fund_house, S.plan, S.scheme_option) LIKE ?");
          args.push(`%${likeEscape(t)}%`);
        });
    }
    if (plan === "direct" || plan === "regular") {
      where.push("(S.plan LIKE ? OR (S.plan IS NULL AND S.scheme_name LIKE ?))");
      args.push(`${plan}%`, `%${plan}%`);
    }
    const rows = await query(
      `SELECT S.amfi_code, S.scheme_name, S.plan, S.scheme_option, S.fund_house, S.category, S.latest_nav, S.latest_nav_date,
              (W.id IS NOT NULL) AS watching
         FROM mf_schemes S
         LEFT JOIN frontend_mf_watchlist W ON W.amfi_code = S.amfi_code AND W.account_code = ?
        WHERE ${where.join(" AND ")}
        ORDER BY S.scheme_name ASC, S.amfi_code ASC
        LIMIT ${LIMITS.results + 1}`,
      [account, ...args]
    );
    return {
      marketDate,
      more: rows.length > LIMITS.results,
      results: rows.slice(0, LIMITS.results).map((r) => ({
        code: r.amfi_code,
        name: r.scheme_name,
        plan: r.plan,
        option: r.scheme_option,
        fundHouse: r.fund_house,
        category: r.category,
        nav: r.latest_nav === null ? null : Number(r.latest_nav),
        navDate: isoDay(r.latest_nav_date),
        watching: Boolean(Number(r.watching)),
      })),
    };
  }

  async function add(account, body) {
    const code = String((body && body.code) || "").trim();
    if (!/^\d{1,10}$/.test(code)) throw new WatchlistError("Choose a scheme to add");
    const [scheme] = await query("SELECT amfi_code, isin_growth FROM mf_schemes WHERE amfi_code = ? LIMIT 1", [code]);
    if (!scheme) throw new WatchlistError("Scheme not found", 404);
    const [{ n }] = await query("SELECT COUNT(*) AS n FROM frontend_mf_watchlist WHERE account_code = ? AND amfi_code IS NOT NULL", [account]);
    if (Number(n) >= LIMITS.items) throw new WatchlistError(`Your watchlist is full (${LIMITS.items} schemes). Remove one first.`, 409);
    await query(
      "INSERT IGNORE INTO frontend_mf_watchlist (account_code, amfi_code, isin, created_at) VALUES (?, ?, ?, ?)",
      [account, code, scheme.isin_growth, now()]
    );
    return list(account);
  }

  async function remove(account, code) {
    await query("DELETE FROM frontend_mf_watchlist WHERE account_code = ? AND amfi_code = ?", [account, String(code || "")]);
    return list(account);
  }

  return { list, search, add, remove };
}

module.exports = { createMfWatchlistService, WatchlistError, LIMITS, performance, sparkline, shiftIso };
