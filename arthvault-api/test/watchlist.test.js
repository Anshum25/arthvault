const test = require("node:test");
const assert = require("node:assert/strict");
const { createWatchlistService, normaliseItems, WatchlistInputError, MAX_ITEMS } = require("../api/WatchList/watchlist");

// In-memory frontend_watchlist with transaction support (one connection at a time).
function fakePool({ failInsert = false } = {}) {
  let rows = [{ id: 1, account_code: "OTHER", stockCode: "TCS", position: 1 }];
  let nextId = 2;
  const log = [];
  function query(sql, params, cb) {
    log.push(sql);
    setImmediate(() => {
      if (/^SELECT/.test(sql)) {
        const out = rows.filter((r) => r.account_code === params[0]).sort((a, b) => a.position - b.position || a.id - b.id);
        return cb(null, out.map((r) => ({ symbol: r.stockCode, position: r.position })));
      }
      if (/^DELETE/.test(sql)) {
        rows = rows.filter((r) => r.account_code !== params[0]);
        return cb(null, {});
      }
      if (/^INSERT/.test(sql)) {
        if (failInsert) return cb(Object.assign(new Error("insert failed"), { code: "ER_FAKE" }));
        for (const [account_code, stockCode, position] of params[0]) rows.push({ id: nextId++, account_code, stockCode, position });
        return cb(null, {});
      }
      cb(new Error("unexpected sql"));
    });
  }
  const pool = {
    query,
    getConnection(cb) {
      let snapshot = null;
      const c = {
        query,
        beginTransaction: (done) => { snapshot = rows.map((r) => ({ ...r })); log.push("BEGIN"); done(); },
        commit: (done) => { log.push("COMMIT"); done(); },
        rollback: (done) => { rows = snapshot; log.push("ROLLBACK"); done(); },
        release: () => log.push("RELEASE"),
      };
      setImmediate(() => cb(null, c));
    },
  };
  return { pool, log, rows: () => rows };
}

test("fetch returns only this account's symbols in position order", async () => {
  const db = fakePool();
  const svc = createWatchlistService(db.pool);
  await svc.replace("ACC1", [{ symbol: "infy" }, { symbol: "M&M" }]);
  assert.deepEqual(await svc.fetch("ACC1"), [{ symbol: "INFY", id: 1 }, { symbol: "M&M", id: 2 }]);
  assert.deepEqual(await svc.fetch("OTHER"), [{ symbol: "TCS", id: 1 }], "other accounts untouched");
});

test("replace runs in one transaction and dedupes by symbol", async () => {
  const db = fakePool();
  const svc = createWatchlistService(db.pool);
  const count = await svc.replace("ACC1", [{ symbol: "IGL" }, { symbol: "igl", id: 9 }, "SBIN"]);
  assert.equal(count, 2);
  assert.deepEqual(db.log.filter((l) => !/^SELECT/.test(l)).map((l) => l.split(" ")[0]), ["BEGIN", "DELETE", "INSERT", "COMMIT", "RELEASE"]);
});

test("an empty list clears the watchlist without an insert", async () => {
  const db = fakePool();
  const svc = createWatchlistService(db.pool);
  await svc.replace("ACC1", [{ symbol: "IGL" }]);
  assert.equal(await svc.replace("ACC1", []), 0);
  assert.deepEqual(await svc.fetch("ACC1"), []);
});

test("a failed insert rolls back, keeping the previous list", async () => {
  const ok = fakePool();
  const svc = createWatchlistService(ok.pool);
  await svc.replace("ACC1", [{ symbol: "IGL" }]);

  const failing = fakePool({ failInsert: true });
  const svc2 = createWatchlistService(failing.pool);
  await assert.rejects(svc2.replace("OTHER", [{ symbol: "INFY" }]), /insert failed/);
  assert.deepEqual(await svc2.fetch("OTHER"), [{ symbol: "TCS", id: 1 }], "old list restored");
  assert.ok(failing.log.includes("ROLLBACK") && failing.log.includes("RELEASE"));
});

test("input validation", () => {
  assert.throws(() => normaliseItems("IGL"), WatchlistInputError);
  assert.throws(() => normaliseItems([{ symbol: "DROP TABLE" }]), WatchlistInputError);
  assert.throws(() => normaliseItems([{ symbol: "" }]), WatchlistInputError);
  assert.throws(() => normaliseItems([{ symbol: 42 }]), WatchlistInputError);
  assert.throws(() => normaliseItems(Array.from({ length: MAX_ITEMS + 1 }, (_, i) => ({ symbol: `S${i}` }))), WatchlistInputError);
  assert.deepEqual(normaliseItems([{ symbol: " bajaj-auto " }, { symbol: "500325" }]), ["BAJAJ-AUTO", "500325"]);
});
