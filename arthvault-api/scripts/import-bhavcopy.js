#!/usr/bin/env node
// Import NSE end-of-day closing prices (cash-market bhavcopy) into nse_bhav_latest.
//
//   npm run import:bhavcopy -- <file.csv | file.csv.zip>   import a file you downloaded
//   npm run import:bhavcopy -- --date 2026-12-18           download that day from NSE's archive
//
// Options:
//   --dry-run        parse and report, change nothing
//   --force          allow replacing newer prices with an older day
//   --min-rows N     refuse files with fewer rows (default 500; a full file has ~3,000)
//
// Download the file yourself from nseindia.com > All Reports > Equities > "CM - Bhavcopy"
// if the archive download is refused.

require("dotenv").config();
const fs = require("fs");
const { parseBhavcopyFile, bhavcopyUrl, replaceBhav, BhavcopyError } = require("../api/MarketData/Bhavcopy");

function usage(message) {
  if (message) console.error(`Error: ${message}\n`);
  console.error("Usage: npm run import:bhavcopy -- <file.csv|file.csv.zip> | --date YYYY-MM-DD  [--dry-run] [--force] [--min-rows N]");
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { dryRun: false, force: false, minRows: 500, file: null, date: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--force") opts.force = true;
    else if (a === "--date") opts.date = argv[++i];
    else if (a === "--min-rows") opts.minRows = Number(argv[++i]);
    else if (a === "-h" || a === "--help") usage();
    else if (a.startsWith("-")) usage(`unknown option ${a}`);
    else if (!opts.file) opts.file = a;
    else usage("give one file");
  }
  if (!opts.file === !opts.date) usage("give either a file or --date");
  if (!Number.isInteger(opts.minRows) || opts.minRows < 1) usage("--min-rows must be a positive whole number");
  return opts;
}

async function download(date) {
  const url = bhavcopyUrl(date);
  console.log(`Downloading ${url}`);
  let res;
  try {
    res = await fetch(url, { headers: { "User-Agent": "ArthVault-bhavcopy-importer", Accept: "application/zip,*/*" }, signal: AbortSignal.timeout(30000) });
  } catch (err) {
    throw new BhavcopyError(`Download failed (${err.name === "TimeoutError" ? "timed out" : err.message}).`);
  }
  if (res.status === 404) throw new BhavcopyError(`No bhavcopy for ${date} (HTTP 404): a weekend, an exchange holiday, or not published yet (usually after 6 pm IST).`);
  if (!res.ok) throw new BhavcopyError(`NSE refused the download (HTTP ${res.status}). Download the file from nseindia.com and pass its path instead.`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const buf = opts.file ? fs.readFileSync(opts.file) : await download(opts.date);
  const parsed = parseBhavcopyFile(buf);
  if (opts.date && parsed.tradeDate !== opts.date) {
    throw new BhavcopyError(`Asked for ${opts.date} but the file is for ${parsed.tradeDate}.`);
  }
  const bySeries = parsed.rows.reduce((m, r) => ((m[r.series] = (m[r.series] || 0) + 1), m), {});
  console.log(`Parsed ${parsed.format} bhavcopy for ${parsed.tradeDate}: ${parsed.rows.length} rows (EQ ${bySeries.EQ || 0}, BE ${bySeries.BE || 0}), ${parsed.skipped} skipped.`);

  if (opts.dryRun) {
    console.log("Dry run: database not changed.");
    return;
  }

  const { conn } = require("../connection/index");
  try {
    const result = await replaceBhav(conn, parsed, { force: opts.force, minRows: opts.minRows });
    console.log(`Imported ${result.imported} closing prices for ${result.tradeDate} (replaced ${result.previous.rows} rows${result.previous.date ? ` from ${result.previous.date}` : ""}).`);
  } finally {
    conn.end();
  }
}

main().catch((err) => {
  console.error(`Error: ${err instanceof BhavcopyError ? err.message : (err && (err.code || err.message)) || err}`);
  process.exit(1);
});
