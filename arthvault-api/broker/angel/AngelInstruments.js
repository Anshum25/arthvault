"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
const { E } = require("../errors");
const { istParts } = require("../market/marketStatus");

// Official SmartAPI instrument master (public file, no credentials needed).
const MASTER_URL = "https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json";

// Keep only NSE cash-equity series "EQ" rows (e.g. RELIANCE-EQ). Indices, F&O, BE/SM and
// other series are left out on purpose for this release.
function toEquities(rows) {
  const out = [];
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || r.exch_seg !== "NSE" || typeof r.symbol !== "string" || !r.symbol.endsWith("-EQ")) continue;
    if (r.instrumenttype) continue;
    if (!/^\d{1,12}$/.test(String(r.token))) continue;
    const tickPaise = Number(r.tick_size);
    const symbol = r.symbol.slice(0, -3);
    if (!/^[A-Z0-9&.-]{1,30}$/.test(symbol)) continue;
    out.push({
      symbol,
      brokerSymbol: r.symbol,
      token: String(r.token),
      name: typeof r.name === "string" ? r.name : symbol,
      // tick_size in the master is in paise (e.g. "5.000000" = Rs 0.05).
      tickSize: Number.isFinite(tickPaise) && tickPaise > 0 ? +(tickPaise / 100).toFixed(4) : 0.05,
      lotSize: Number(r.lotsize) > 0 ? Number(r.lotsize) : 1,
    });
  }
  return out;
}

function createAngelInstruments({ config, fetcher = globalThis.fetch, now = () => new Date() }) {
  let bySymbol = null;
  let byToken = null;
  let loadedDay = null;
  let loading = null;

  function index(items, day) {
    bySymbol = new Map(items.map((i) => [i.symbol, i]));
    byToken = new Map(items.map((i) => [i.token, i]));
    loadedDay = day;
  }

  async function readCache(file, day) {
    try {
      const cached = JSON.parse(await fs.readFile(file, "utf8"));
      if (cached && cached.day === day && Array.isArray(cached.items) && cached.items.length > 100) return cached.items;
    } catch {}
    return null;
  }

  async function download() {
    let res;
    try {
      res = await fetcher(MASTER_URL, { redirect: "error", signal: AbortSignal.timeout(120000) });
    } catch {
      throw E.upstream("Could not download the Angel One instrument master");
    }
    if (!res.ok) throw E.upstream("Instrument master download failed (" + res.status + ")");
    const items = toEquities(await res.json());
    if (items.length < 100) throw E.upstream("Instrument master looks incomplete");
    return items;
  }

  // The master changes daily (listings, suspensions); refresh once per IST trading day.
  async function ensure() {
    const day = istParts(now()).ymd;
    if (bySymbol && loadedDay === day) return;
    if (!loading) {
      loading = (async () => {
        const file = config().instrumentCacheFile;
        let items = await readCache(file, day);
        if (!items) {
          items = await download();
          await fs.mkdir(path.dirname(file), { recursive: true });
          await fs.writeFile(file, JSON.stringify({ day, source: MASTER_URL, items }), { mode: 0o600 });
        }
        index(items, day);
      })().finally(() => {
        loading = null;
      });
    }
    await loading;
  }

  function normalizeSymbol(input) {
    if (typeof input !== "string") return null;
    const s = input.trim().toUpperCase().replace(/^NSE:/, "").replace(/-EQ$/, "");
    return /^[A-Z0-9&.-]{1,30}$/.test(s) ? s : null;
  }

  return {
    ensure,
    async resolve(input) {
      const symbol = normalizeSymbol(input);
      if (!symbol) throw E.validation("Enter an NSE equity symbol");
      await ensure();
      const item = bySymbol.get(symbol);
      if (!item) throw E.notFound(`${symbol} is not an NSE EQ instrument in today's instrument master`);
      return item;
    },
    async byToken(token) {
      await ensure();
      return byToken.get(String(token)) || null;
    },
    async search(query, limit = 15) {
      const q = typeof query === "string" ? query.trim().toUpperCase() : "";
      if (!q || q.length > 30) return [];
      await ensure();
      const starts = [];
      const contains = [];
      for (const item of bySymbol.values()) {
        if (item.symbol.startsWith(q)) starts.push(item);
        else if (item.name.toUpperCase().includes(q)) contains.push(item);
      }
      starts.sort((a, b) => a.symbol.length - b.symbol.length || a.symbol.localeCompare(b.symbol));
      return starts.concat(contains).slice(0, limit);
    },
    normalizeSymbol,
    _index: index,
  };
}

module.exports = { createAngelInstruments, toEquities, MASTER_URL };
