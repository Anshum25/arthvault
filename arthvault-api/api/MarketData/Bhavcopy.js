// NSE cash-market bhavcopy (end-of-day closing prices) -> nse_bhav_latest.
//
// Reads either format NSE has published:
//   - UDiFF (current, since July 2024): BhavCopy_NSE_CM_0_0_0_YYYYMMDD_F_0000.csv(.zip)
//     columns TradDt, TckrSymb, SctySrs, ClsPric, ISIN, ...
//   - Legacy: cmDDMONYYYYbhav.csv(.zip), columns SYMBOL, SERIES, CLOSE, TIMESTAMP, ISIN, ...
//
// nse_bhav_latest keeps one trading day: an import replaces the table in a single
// transaction, and refuses to replace a newer day with an older one unless forced.

const zlib = require("zlib");

const SYMBOL = /^[A-Z0-9][A-Z0-9&.\-]{0,29}$/;
const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };

class BhavcopyError extends Error {}

// ---------------------------------------------------------------- zip (first entry only)
function isZip(buf) {
  return buf.length >= 4 && buf.readUInt32LE(0) === 0x04034b50;
}

function unzipFirstEntry(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new BhavcopyError("Not a valid zip file");
  if (buf.readUInt16LE(eocd + 10) < 1) throw new BhavcopyError("The zip file is empty");
  const cd = buf.readUInt32LE(eocd + 16);
  if (buf.readUInt32LE(cd) !== 0x02014b50) throw new BhavcopyError("Damaged zip file");

  const method = buf.readUInt16LE(cd + 10);
  const crc = buf.readUInt32LE(cd + 16);
  const compressedSize = buf.readUInt32LE(cd + 20);
  const size = buf.readUInt32LE(cd + 24);
  const nameLength = buf.readUInt16LE(cd + 28);
  const local = buf.readUInt32LE(cd + 42);
  const name = buf.toString("utf8", cd + 46, cd + 46 + nameLength);
  if (buf.readUInt32LE(local) !== 0x04034b50) throw new BhavcopyError("Damaged zip file");

  const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
  const raw = buf.subarray(start, start + compressedSize);
  let data;
  if (method === 0) data = raw;
  else if (method === 8) data = zlib.inflateRawSync(raw);
  else throw new BhavcopyError(`Unsupported zip compression method ${method}`);

  if (data.length !== size || (typeof zlib.crc32 === "function" && zlib.crc32(data) !== crc)) {
    throw new BhavcopyError("The zip file is incomplete or corrupt (checksum mismatch)");
  }
  return { name, data };
}

// ---------------------------------------------------------------- CSV
function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else quoted = false;
      } else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  out.push(cur.trim());
  return out;
}

function toIsoDate(value) {
  const s = String(value || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/); // 18-DEC-2026 (legacy)
  if (m && MONTHS[m[2].toUpperCase()]) {
    return `${m[3]}-${String(MONTHS[m[2].toUpperCase()]).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  return null;
}

const FORMATS = [
  { name: "UDiFF", symbol: "TckrSymb", series: "SctySrs", close: "ClsPric", date: "TradDt", isin: "ISIN", segment: "Sgmt" },
  { name: "legacy", symbol: "SYMBOL", series: "SERIES", close: "CLOSE", date: "TIMESTAMP", isin: "ISIN" },
];

// text -> { format, tradeDate: "YYYY-MM-DD", rows: [{ symbol, series, close, isin }], skipped }
function parseBhavcopy(text) {
  const lines = String(text).replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length < 2) throw new BhavcopyError("The file has no data rows");
  const header = parseCsvLine(lines[0]);
  const format = FORMATS.find((f) => [f.symbol, f.series, f.close, f.date].every((c) => header.includes(c)));
  if (!format) throw new BhavcopyError("Not an NSE cash-market bhavcopy (expected UDiFF or legacy column names)");
  const col = (name) => header.indexOf(name);
  const at = { symbol: col(format.symbol), series: col(format.series), close: col(format.close), date: col(format.date), isin: col(format.isin), segment: format.segment ? col(format.segment) : -1 };

  const dates = new Set();
  const rows = [];
  const seen = new Set();
  let skipped = 0;
  for (const line of lines.slice(1)) {
    const f = parseCsvLine(line);
    if (at.segment >= 0 && f[at.segment] && f[at.segment] !== "CM") {
      skipped++;
      continue;
    }
    const symbol = (f[at.symbol] || "").toUpperCase();
    const series = (f[at.series] || "").toUpperCase();
    const close = Number(f[at.close]);
    const date = toIsoDate(f[at.date]);
    if (!SYMBOL.test(symbol) || !/^[A-Z0-9]{1,4}$/.test(series) || !Number.isFinite(close) || close <= 0 || !date) {
      skipped++;
      continue;
    }
    const key = `${symbol}|${series}`;
    if (seen.has(key)) {
      skipped++;
      continue;
    }
    seen.add(key);
    dates.add(date);
    rows.push({ symbol, series, close, isin: at.isin >= 0 && f[at.isin] ? f[at.isin] : null });
  }
  if (rows.length === 0) throw new BhavcopyError("No valid price rows in the file");
  if (dates.size !== 1) throw new BhavcopyError(`The file mixes trading dates (${[...dates].sort().join(", ")})`);
  return { format: format.name, tradeDate: [...dates][0], rows, skipped };
}

function parseBhavcopyFile(buf) {
  if (isZip(buf)) {
    const entry = unzipFirstEntry(buf);
    return { ...parseBhavcopy(entry.data.toString("utf8")), entry: entry.name };
  }
  return parseBhavcopy(buf.toString("utf8"));
}

// NSE archive URL for a trading day's UDiFF cash-market bhavcopy.
function bhavcopyUrl(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) throw new BhavcopyError("Date must be YYYY-MM-DD");
  return `https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_${isoDate.replace(/-/g, "")}_F_0000.csv.zip`;
}

// ---------------------------------------------------------------- database
function isoOf(value) {
  if (!value) return null;
  if (value instanceof Date) {
    // DATE columns arrive as local midnight.
    const p = (n) => String(n).padStart(2, "0");
    return `${value.getFullYear()}-${p(value.getMonth() + 1)}-${p(value.getDate())}`;
  }
  return toIsoDate(String(value).slice(0, 10));
}

async function replaceBhav(pool, parsed, { force = false, minRows = 1, batchSize = 1000 } = {}) {
  if (parsed.rows.length < minRows) {
    throw new BhavcopyError(`Only ${parsed.rows.length} rows (minimum ${minRows}); the file looks incomplete. Use --min-rows to override.`);
  }
  const db = await new Promise((resolve, reject) => pool.getConnection((err, c) => (err ? reject(err) : resolve(c))));
  const run = (sql, params) => new Promise((resolve, reject) => db.query(sql, params, (err, r) => (err ? reject(err) : resolve(r))));
  try {
    await new Promise((resolve, reject) => db.beginTransaction((err) => (err ? reject(err) : resolve())));
    const [current] = await run("SELECT MAX(`TIMESTAMP`) AS latest, COUNT(*) AS n FROM nse_bhav_latest FOR UPDATE");
    const previous = { date: isoOf(current && current.latest), rows: Number((current && current.n) || 0) };
    if (previous.date && previous.date > parsed.tradeDate && !force) {
      throw new BhavcopyError(`The table already holds newer prices (${previous.date}) than this file (${parsed.tradeDate}). Use --force to replace them.`);
    }
    await run("DELETE FROM nse_bhav_latest");
    for (let i = 0; i < parsed.rows.length; i += batchSize) {
      const chunk = parsed.rows.slice(i, i + batchSize).map((r) => [r.symbol, r.series, parsed.tradeDate, r.close, r.isin]);
      await run("INSERT INTO nse_bhav_latest (SYMBOL, SERIES, `TIMESTAMP`, CLOSE, ISIN) VALUES ?", [chunk]);
    }
    await new Promise((resolve, reject) => db.commit((err) => (err ? reject(err) : resolve())));
    return { previous, imported: parsed.rows.length, tradeDate: parsed.tradeDate };
  } catch (err) {
    await new Promise((resolve) => db.rollback(() => resolve()));
    throw err;
  } finally {
    db.release();
  }
}

module.exports = {
  BhavcopyError,
  isZip,
  unzipFirstEntry,
  parseCsvLine,
  toIsoDate,
  parseBhavcopy,
  parseBhavcopyFile,
  bhavcopyUrl,
  replaceBhav,
};
