// GET /dashboard   [UserAuth -> req.account_code]
// Summary for the logged-in account only: holdings, cash, recent activity, watchlist, market status.
const { ExecuteQuery } = require("../../exports/ExecuteQuery");
const { readConfig } = require("../../broker/config");
const { createDashboardService } = require("./DashboardService");

const service = createDashboardService({
  query: ExecuteQuery,
  holidays: readConfig(process.env).nseHolidays,
});

async function summary(req, res) {
  if (!req.account_code) return res.status(401).json({ error: true, message: "Sign in first" });
  try {
    const data = await service.summary(req.account_code);
    return res.json({ error: false, data });
  } catch (err) {
    console.error("[dashboard] summary failed:", (err && (err.code || err.message)) || err);
    return res.status(500).json({ error: true, message: "Couldn't load the dashboard" });
  }
}

module.exports = { summary };
