const test = require("node:test");
const assert = require("node:assert/strict");
const zlib = require("zlib");
const B = require("../api/MarketData/Bhavcopy");

// Minimal one-file zip writer (deflate or stored) for test fixtures.
function makeZip(name, content, { method = 8, corrupt = false } = {}) {
  const data = Buffer.from(content);
  const body = method === 8 ? zlib.deflateRawSync(data) : data;
  const crc = zlib.crc32(data) ^ (corrupt ? 1 : 0);
  const nameBuf = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(method, 8);
  local.writeUInt32LE(crc >>> 0, 14); local.writeUInt32LE(body.length, 18); local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  const cd = Buffer.alloc(46);
  cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(method, 10);
  cd.writeUInt32LE(crc >>> 0, 16); cd.writeUInt32LE(body.length, 20); cd.writeUInt32LE(data.length, 24);
  cd.writeUInt16LE(nameBuf.length, 28); cd.writeUInt32LE(0, 42);
  const cdOffset = local.length + nameBuf.length + body.length;
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cd.length + nameBuf.length, 12); eocd.writeUInt32LE(cdOffset, 16);
  return Buffer.concat([local, nameBuf, body, cd, nameBuf, eocd]);
}

const UDIFF = [
  "TradDt,BizDt,Sgmt,Src,FinInstrmTp,FinInstrmId,ISIN,TckrSymb,SctySrs,XpryDt,FininstrmActlXpryDt,StrkPric,OptnTp,FinInstrmNm,OpnPric,HghPric,LwPric,ClsPric,LastPric,PrvsClsgPric",
  '2026-12-18,2026-12-18,CM,NSE,STK,2885,INE002A01018,RELIANCE,EQ,,,,,"RELIANCE INDUSTRIES LTD",1300,1310,1290,1302.45,1302.5,1295',
  '2026-12-18,2026-12-18,CM,NSE,STK,17963,INE154A01025,ITC,EQ,,,,,"ITC LTD",440,445,438,442.1,442,439',
  '2026-12-18,2026-12-18,CM,NSE,STK,999,INE000000000,ABC,BE,,,,,"ABC, LTD (quoted comma)",10,11,9,10.5,10.5,10',
  "2026-12-18,2026-12-18,CM,NSE,STK,1,INE000000001,BADPRICE,EQ,,,,,X,0,0,0,0,0,0",
].join("\r\n");

const LEGACY = [
  "SYMBOL,SERIES,OPEN,HIGH,LOW,CLOSE,LAST,PREVCLOSE,TOTTRDQTY,TOTTRDVAL,TIMESTAMP,TOTALTRADES,ISIN,",
  "TCS,EQ,3900,3990,3890,3975.6,3975,3910,100,1,18-DEC-2026,10,INE467B01029,",
  "M&M,EQ,3000,3050,2990,3021.3,3021,3000,100,1,18-DEC-2026,10,INE101A01026,",
].join("\n");

test("parses UDiFF: quoted commas, skips invalid prices", () => {
  const p = B.parseBhavcopy(UDIFF);
  assert.equal(p.format, "UDiFF");
  assert.equal(p.tradeDate, "2026-12-18");
  assert.deepEqual(p.rows.map((r) => [r.symbol, r.series, r.close]), [["RELIANCE", "EQ", 1302.45], ["ITC", "EQ", 442.1], ["ABC", "BE", 10.5]]);
  assert.equal(p.rows[0].isin, "INE002A01018");
  assert.equal(p.skipped, 1);
});

test("parses the legacy format and its DD-MON-YYYY dates", () => {
  const p = B.parseBhavcopy(LEGACY);
  assert.equal(p.format, "legacy");
  assert.equal(p.tradeDate, "2026-12-18");
  assert.deepEqual(p.rows.map((r) => r.symbol), ["TCS", "M&M"]);
});

test("reads deflated and stored zips; rejects a corrupt one", () => {
  for (const method of [8, 0]) {
    const p = B.parseBhavcopyFile(makeZip("BhavCopy_NSE_CM_0_0_0_20261218_F_0000.csv", UDIFF, { method }));
    assert.equal(p.rows.length, 3);
    assert.equal(p.entry, "BhavCopy_NSE_CM_0_0_0_20261218_F_0000.csv");
  }
  assert.throws(() => B.parseBhavcopyFile(makeZip("x.csv", UDIFF, { corrupt: true })), /checksum/);
  assert.equal(B.parseBhavcopyFile(Buffer.from(LEGACY)).rows.length, 2, "plain CSV works too");
});

test("rejects files that are not a bhavcopy or mix trading dates", () => {
  assert.throws(() => B.parseBhavcopy("a,b,c\n1,2,3"), B.BhavcopyError);
  assert.throws(() => B.parseBhavcopy(LEGACY + "\nINFY,EQ,1,1,1,1700,1,1,1,1,17-DEC-2026,1,INE009A01021,"), /mixes trading dates/);
});

test("archive URL", () => {
  assert.equal(B.bhavcopyUrl("2026-12-18"), "https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20261218_F_0000.csv.zip");
  assert.throws(() => B.bhavcopyUrl("18-12-2026"), B.BhavcopyError);
});

// In-memory nse_bhav_latest with transaction support.
function fakePool(initial = [], { failInsert = false } = {}) {
  let rows = initial.map((r) => ({ ...r }));
  const log = [];
  const query = (sql, params, cb) => {
    if (typeof params === "function") { cb = params; params = []; }
    log.push(sql.split(" ")[0]);
    setImmediate(() => {
      if (/^SELECT MAX/.test(sql)) {
        const latest = rows.reduce((m, r) => (!m || r.TIMESTAMP > m ? r.TIMESTAMP : m), null);
        return cb(null, [{ latest, n: rows.length }]);
      }
      if (/^DELETE/.test(sql)) { rows = []; return cb(null, {}); }
      if (/^INSERT/.test(sql)) {
        if (failInsert) return cb(new Error("insert failed"));
        for (const [SYMBOL, SERIES, TIMESTAMP, CLOSE, ISIN] of params[0]) rows.push({ SYMBOL, SERIES, TIMESTAMP, CLOSE, ISIN });
        return cb(null, {});
      }
      cb(new Error("unexpected " + sql));
    });
  };
  return {
    log,
    rows: () => rows,
    getConnection(cb) {
      let snap;
      setImmediate(() => cb(null, {
        query,
        beginTransaction: (d) => { snap = rows.map((r) => ({ ...r })); log.push("BEGIN"); d(); },
        commit: (d) => { log.push("COMMIT"); d(); },
        rollback: (d) => { rows = snap; log.push("ROLLBACK"); d(); },
        release: () => log.push("RELEASE"),
      }));
    },
  };
}

const OLD = [{ SYMBOL: "OLD", SERIES: "EQ", TIMESTAMP: "2026-12-17", CLOSE: 1, ISIN: null }];

test("import replaces the previous day in one transaction, in batches", async () => {
  const pool = fakePool(OLD);
  const parsed = B.parseBhavcopy(UDIFF);
  const r = await B.replaceBhav(pool, parsed, { batchSize: 2 });
  assert.deepEqual(r, { previous: { date: "2026-12-17", rows: 1 }, imported: 3, tradeDate: "2026-12-18" });
  assert.deepEqual(pool.rows().map((x) => [x.SYMBOL, x.TIMESTAMP]), [["RELIANCE", "2026-12-18"], ["ITC", "2026-12-18"], ["ABC", "2026-12-18"]]);
  assert.deepEqual(pool.log, ["BEGIN", "SELECT", "DELETE", "INSERT", "INSERT", "COMMIT", "RELEASE"]);
});

test("refuses an older day unless forced, and keeps the current prices", async () => {
  const newer = [{ SYMBOL: "NEW", SERIES: "EQ", TIMESTAMP: "2026-12-19", CLOSE: 1, ISIN: null }];
  const pool = fakePool(newer);
  await assert.rejects(B.replaceBhav(pool, B.parseBhavcopy(UDIFF)), /newer prices \(2026-12-19\)/);
  assert.deepEqual(pool.rows().map((x) => x.SYMBOL), ["NEW"]);
  assert.ok(pool.log.includes("ROLLBACK"));
  await B.replaceBhav(pool, B.parseBhavcopy(UDIFF), { force: true });
  assert.equal(pool.rows().length, 3);
});

test("refuses a file below the minimum row count, before touching the table", async () => {
  const pool = fakePool(OLD);
  await assert.rejects(B.replaceBhav(pool, B.parseBhavcopy(UDIFF), { minRows: 500 }), /looks incomplete/);
  assert.deepEqual(pool.log, []);
});

test("a failed insert rolls back to the previous prices", async () => {
  const pool = fakePool(OLD, { failInsert: true });
  await assert.rejects(B.replaceBhav(pool, B.parseBhavcopy(UDIFF)), /insert failed/);
  assert.deepEqual(pool.rows().map((x) => x.SYMBOL), ["OLD"]);
});
