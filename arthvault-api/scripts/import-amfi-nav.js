#!/usr/bin/env node
// Import mutual fund NAVs published by AMFI into mf_schemes and mf_nav_history.
//
//   npm run import:amfi-nav -- --latest                              download today's NAVAll.txt
//   npm run import:amfi-nav -- --from 2026-09-21 --to 2026-12-20     download the NAV history report
//   npm run import:amfi-nav -- <file.txt>                            import a file you downloaded
//
// Run --latest once a day (AMFI publishes by about 11 pm IST). Use --from/--to once to backfill
// history, so the watchlist can show 1W/1M/3M/1Y returns; ranges are fetched 30 days at a time.
//
// Options:
//   --dry-run        parse and report, change nothing
//   --min-rows N     refuse a file with fewer rows (default 1000; NAVAll has ~14,500)

require("dotenv").config();
const fs = require("fs");
const { parseAmfiNav, LATEST_URL, historyUrl, saveNavs, AmfiNavError } = require("../api/MarketData/AmfiNav");

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 24 * 60 * 60 * 1000;

function usage(message) {
  if (message) console.error(`Error: ${message}\n`);
  console.error("Usage: npm run import:amfi-nav -- --latest | --from YYYY-MM-DD --to YYYY-MM-DD | <file.txt>  [--dry-run] [--min-rows N]");
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { latest: false, from: null, to: null, file: null, dryRun: false, minRows: 1000 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--latest") opts.latest = true;
    else if (a === "--from") opts.from = argv[++i];
    else if (a === "--to") opts.to = argv[++i];
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--min-rows") opts.minRows = Number(argv[++i]);
    else if (a === "-h" || a === "--help") usage();
    else if (a.startsWith("-")) usage(`unknown option ${a}`);
    else if (!opts.file) opts.file = a;
    else usage("give one file");
  }
  const modes = [opts.latest, Boolean(opts.from || opts.to), Boolean(opts.file)].filter(Boolean).length;
  if (modes !== 1) usage("give exactly one of --latest, --from/--to, or a file");
  if ((opts.from || opts.to) && !(ISO.test(opts.from || "") && ISO.test(opts.to || ""))) usage("--from and --to must both be YYYY-MM-DD");
  if (opts.from && opts.from > opts.to) usage("--from must not be after --to");
  if (opts.from && (Date.parse(opts.to) - Date.parse(opts.from)) / DAY > 400) usage("ranges are limited to 400 days");
  if (!Number.isInteger(opts.minRows) || opts.minRows < 1) usage("--min-rows must be a positive whole number");
  return opts;
}

async function download(url) {
  console.log(`Downloading ${url}`);
  let res;
  try {
    res = await fetch(url, { headers: { "User-Agent": "ArthVault-nav-importer", Accept: "text/plain,*/*" }, redirect: "follow", signal: AbortSignal.timeout(180000) });
  } catch (err) {
    throw new AmfiNavError(`Download failed (${err.name === "TimeoutError" ? "timed out" : err.message}).`);
  }
  if (!res.ok) throw new AmfiNavError(`AMFI refused the download (HTTP ${res.status}). Download the file from amfiindia.com and pass its path instead.`);
  return res.text();
}

// 30-day windows covering [from, to].
function windows(from, to) {
  const out = [];
  for (let start = Date.parse(from); start <= Date.parse(to); start += 30 * DAY) {
    const end = Math.min(start + 29 * DAY, Date.parse(to));
    out.push([new Date(start).toISOString().slice(0, 10), new Date(end).toISOString().slice(0, 10)]);
  }
  return out;
}

function describe(parsed) {
  const dates = new Set(parsed.rows.map((r) => r.date));
  const latestDay = parsed.rows.filter((r) => r.date === parsed.lastDate).length;
  return `${parsed.format} file: ${parsed.rows.length} NAVs over ${dates.size} date(s), ${parsed.firstDate} to ${parsed.lastDate} (${latestDay} on the last date), ${parsed.skipped} skipped`;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const jobs = opts.file
    ? [{ label: opts.file, load: async () => fs.readFileSync(opts.file, "utf8"), minRows: opts.minRows }]
    : opts.latest
      ? [{ label: "latest", load: () => download(LATEST_URL), minRows: opts.minRows }]
      : windows(opts.from, opts.to).map(([a, b]) => ({ label: `${a}..${b}`, load: () => download(historyUrl(a, b)), minRows: 1 }));

  let pool = null;
  try {
    for (const job of jobs) {
      const parsed = parseAmfiNav(await job.load());
      console.log(`Parsed ${describe(parsed)}.`);
      if (opts.dryRun) continue;
      if (!parsed.rows.length) {
        console.log(`No NAVs for ${job.label} (holidays?); nothing saved.`);
        continue;
      }
      if (!pool) pool = require("../connection/index").conn;
      const result = await saveNavs(pool, parsed, { minRows: job.minRows });
      console.log(`Saved ${result.saved} NAVs (${result.firstDate} to ${result.lastDate}).`);
    }
    if (opts.dryRun) console.log("Dry run: database not changed.");
  } finally {
    if (pool) pool.end();
  }
}

main().catch((err) => {
  console.error(`Error: ${err instanceof AmfiNavError ? err.message : (err && (err.code || err.message)) || err}`);
  process.exit(1);
});
