"use strict";
// Automated tests for the private Angel One integration.
// Every broker response here is a stub defined in this file. Nothing in this suite can reach
// Angel One, place, modify or cancel an order, or feed the running app.
const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");

const { readConfig } = require("../broker/config");
const { createRateLimiter } = require("../broker/rateLimiter");
const { createAngelHttp } = require("../broker/angel/AngelHttp");
const { createAngelSession } = require("../broker/angel/AngelSession");
const { createAngelStream, parseTick } = require("../broker/angel/AngelStream");
const { toEquities, createAngelInstruments } = require("../broker/angel/AngelInstruments");
const { createAngelMarketDataProvider, parseExchangeTime } = require("../broker/angel/AngelMarketDataProvider");
const { freshness } = require("../broker/market/MarketDataProvider");
const { nseMarketStatus } = require("../broker/market/marketStatus");
const { createMarketDataHub } = require("../broker/market/MarketDataHub");
const { mapBrokerStatus } = require("../broker/orders/OrderExecutionProvider");
const { createMemoryOrderStore } = require("../broker/orders/orderStore");
const { createOrderService, ACK_PHRASE } = require("../broker/orders/OrderService");
const { E } = require("../broker/errors");

const fastLimiter = () => createRateLimiter({}, { sleep: async () => {} });
const baseEnv = {
  NODE_ENV: "development",
  ANGEL_SMARTAPI_PRIVATE: "true",
  ANGEL_SMARTAPI_OWNER_ACCOUNT: "OWNER1",
  ANGEL_SMARTAPI_KEY: "test-api-key",
  ANGEL_SMARTAPI_CLIENT_CODE: "A1234567",
  ANGEL_SMARTAPI_PUBLIC_IP: "203.0.113.10",
};
const json = (status, body) => ({ status, ok: status < 400, json: async () => body });

// ---------------------------------------------------------------- config / gates

test("config defaults to read-only and never enables anything in production", () => {
  assert.equal(readConfig({}).enabled, false);
  assert.equal(readConfig(baseEnv).liveOrders, false);
  assert.equal(readConfig({ ...baseEnv, ANGEL_SMARTAPI_ALLOW_ORDERS: "true" }).liveOrders, true);
  const prod = readConfig({ ...baseEnv, NODE_ENV: "production", ANGEL_SMARTAPI_ALLOW_ORDERS: "true" });
  assert.equal(prod.enabled, false);
  assert.equal(prod.liveOrders, false);
  assert.equal(readConfig({ ...baseEnv, ANGEL_SMARTAPI_OWNER_ACCOUNT: "" }).enabled, false);
});

test("route gate: off, remote, cross-origin and non-owner requests are refused", () => {
  const saved = { ...process.env };
  Object.assign(process.env, baseEnv, { ANGEL_SMARTAPI_ORIGIN: "http://localhost:3000" });
  const { featureGate, owner } = require("../api/SmartApiPrivate");
  const res = () => {
    const r = { code: 200, headers: {} };
    r.status = (c) => ((r.code = c), r);
    r.json = (b) => ((r.body = b), r);
    r.setHeader = (k, v) => (r.headers[k] = v);
    return r;
  };
  const req = (over = {}) => ({
    method: "GET",
    socket: { remoteAddress: "127.0.0.1" },
    cookies: { token: "t" },
    get: (h) => ({ Origin: "http://localhost:3000", "X-ArthVault-Intent": "private-smartapi" })[h],
    is: () => true,
    ...over,
  });
  try {
    let passed = false;
    featureGate(req(), res(), () => (passed = true));
    assert.equal(passed, true);

    const remote = res();
    featureGate(req({ socket: { remoteAddress: "198.51.100.7" } }), remote, () => assert.fail("remote allowed"));
    assert.equal(remote.code, 404);

    const csrf = res();
    featureGate(req({ method: "POST", get: () => "https://evil.example" }), csrf, () => assert.fail("bad origin allowed"));
    assert.equal(csrf.code, 403);

    const other = res();
    owner({ account_code: "SOMEONE" }, other, () => assert.fail("non-owner allowed"));
    assert.equal(other.code, 403);

    process.env.NODE_ENV = "production";
    const prod = res();
    featureGate(req(), prod, () => assert.fail("production allowed"));
    assert.equal(prod.code, 404);
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
  }
});

// ---------------------------------------------------------------- REST transport + session

test("REST client sends SmartAPI headers and classifies failures", async () => {
  const calls = [];
  let reply = json(200, { status: true, data: { ok: 1 } });
  const http = createAngelHttp({
    config: () => readConfig(baseEnv),
    limiter: fastLimiter(),
    fetcher: async (url, opts) => {
      calls.push({ url, opts });
      if (reply instanceof Error) throw reply;
      return reply;
    },
  });
  assert.deepEqual(await http.call("quote", { jwt: "jwt-x", body: { a: 1 } }), { ok: 1 });
  const h = calls[0].opts.headers;
  assert.equal(calls[0].url, "https://apiconnect.angelone.in/rest/secure/angelbroking/market/v1/quote/");
  assert.equal(h.Authorization, "Bearer jwt-x");
  assert.equal(h["X-PrivateKey"], "test-api-key");
  assert.equal(h["X-ClientPublicIP"], "203.0.113.10");
  assert.equal(calls[0].opts.redirect, "error");

  reply = json(200, { status: false, errorcode: "AG8002", message: "Token Expired" });
  await assert.rejects(http.call("quote", { jwt: "j" }), { code: "SESSION_EXPIRED" });
  reply = json(200, { status: false, errorcode: "AB4008", message: "Order rejected" });
  await assert.rejects(http.call("placeOrder", { jwt: "j" }), (e) => e.code === "BROKER_ERROR" && e.definite === true);
  reply = new Error("socket hang up");
  await assert.rejects(http.call("placeOrder", { jwt: "j" }), (e) => e.code === "UNKNOWN_OUTCOME" && e.definite === false);
  reply = json(429, {});
  await assert.rejects(http.call("quote", { jwt: "j" }), { code: "RATE_LIMITED" });
  reply = json(503, { message: "down" });
  await assert.rejects(http.call("placeOrder", { jwt: "j" }), (e) => e.definite === false);
});

function fakeAngel({ clientcode = "A1234567" } = {}) {
  const state = { expired: false, logins: 0, bodies: [] };
  const fetcher = async (url, opts) => {
    const body = opts.body ? JSON.parse(opts.body) : null;
    state.bodies.push({ url, body });
    if (url.endsWith("loginByPassword")) {
      state.logins++;
      return json(200, { status: true, data: { jwtToken: "jwt-1", refreshToken: "r-1", feedToken: "f-1" } });
    }
    if (state.expired) return json(200, { status: false, errorcode: "AG8001", message: "Invalid Token" });
    if (url.endsWith("getProfile")) return json(200, { status: true, data: { clientcode } });
    if (url.endsWith("logout")) return json(200, { status: true, data: null });
    return json(200, { status: true, data: {} });
  };
  return { state, fetcher };
}

test("login binds the session to the configured account and keeps tokens server-side", async () => {
  const angel = fakeAngel();
  const config = () => readConfig(baseEnv);
  const session = createAngelSession({ config, http: createAngelHttp({ config, limiter: fastLimiter(), fetcher: angel.fetcher }) });
  await assert.rejects(session.login({ pin: "12a4", totp: "123456" }), { code: "VALIDATION" });
  const status = await session.login({ pin: "1234", totp: "654321" });
  assert.equal(status.state, "CONNECTED");
  assert.equal(status.account, "A1****67");
  assert.ok(!JSON.stringify(status).includes("jwt-1"), "token must not be in status");
  assert.ok(!JSON.stringify(session.status()).includes("1234"));

  const wrong = fakeAngel({ clientcode: "SOMEONE" });
  const s2 = createAngelSession({ config, http: createAngelHttp({ config, limiter: fastLimiter(), fetcher: wrong.fetcher }) });
  await assert.rejects(s2.login({ pin: "1234", totp: "654321" }), { code: "ACCOUNT_MISMATCH" });
  assert.equal(s2.isConnected(), false);
});

test("session expiry fails closed: tokens are dropped and later calls need a new login", async () => {
  const angel = fakeAngel();
  const config = () => readConfig(baseEnv);
  const session = createAngelSession({ config, http: createAngelHttp({ config, limiter: fastLimiter(), fetcher: angel.fetcher }) });
  await session.login({ pin: "1234", totp: "654321" });
  angel.state.expired = true;
  await assert.rejects(session.verifyOwner(), { code: "SESSION_EXPIRED" });
  assert.equal(session.status().state, "EXPIRED");
  await assert.rejects(session.authed("quote", {}), { code: "SESSION_REQUIRED" });
  assert.equal(session.streamCredentials(), null);
});

// ---------------------------------------------------------------- market data

function tickBuffer({ token = "2885", ltpPaise = 250050, ts = Date.UTC(2026, 11, 18, 5, 0, 0), mode = 2 } = {}) {
  const b = Buffer.alloc(123);
  b.writeUInt8(mode, 0);
  b.writeUInt8(1, 1);
  b.write(token, 2, "ascii");
  b.writeBigInt64LE(7n, 27);
  b.writeBigInt64LE(BigInt(ts), 35);
  b.writeBigInt64LE(BigInt(ltpPaise), 43);
  b.writeBigInt64LE(5n, 51);
  b.writeBigInt64LE(249000n, 59);
  b.writeBigInt64LE(123456n, 67);
  b.writeDoubleLE(1000, 75);
  b.writeDoubleLE(2000, 83);
  b.writeBigInt64LE(248000n, 91);
  b.writeBigInt64LE(251000n, 99);
  b.writeBigInt64LE(247000n, 107);
  b.writeBigInt64LE(247500n, 115);
  return b;
}

test("stream packets are parsed little-endian with paise converted to rupees", () => {
  const t = parseTick(tickBuffer());
  assert.equal(t.token, "2885");
  assert.equal(t.lastPrice, 2500.5);
  assert.equal(t.open, 2480);
  assert.equal(t.previousClose, 2475);
  assert.equal(t.volume, 123456);
  assert.equal(t.exchangeTime, "2026-12-18T05:00:00.000Z");
  assert.equal(parseTick(Buffer.alloc(10)), null);
});

test("instrument master keeps NSE EQ only and scales tick size from paise", () => {
  const items = toEquities([
    { token: "2885", symbol: "RELIANCE-EQ", name: "RELIANCE", exch_seg: "NSE", instrumenttype: "", tick_size: "10.000000", lotsize: "1" },
    { token: "1", symbol: "NIFTY", name: "NIFTY", exch_seg: "NSE", instrumenttype: "AMXIDX", tick_size: "0" },
    { token: "2", symbol: "RELIANCE-BE", exch_seg: "NSE", instrumenttype: "", tick_size: "5" },
    { token: "3", symbol: "RELIANCE26DECFUT", exch_seg: "NFO", instrumenttype: "FUTSTK", tick_size: "10" },
    { token: "500325", symbol: "RELIANCE-EQ", exch_seg: "BSE", instrumenttype: "", tick_size: "5" },
  ]);
  assert.deepEqual(items, [{ symbol: "RELIANCE", brokerSymbol: "RELIANCE-EQ", token: "2885", name: "RELIANCE", tickSize: 0.1, lotSize: 1 }]);
});

test("exchange times parse as IST and are never replaced by the current time", () => {
  assert.equal(parseExchangeTime("18-Dec-2026 15:29:59"), "2026-12-18T09:59:59.000Z");
  assert.equal(parseExchangeTime(""), null);
  assert.equal(parseExchangeTime(undefined), null);
});

test("NSE market status phases", () => {
  const at = (iso, h) => nseMarketStatus(new Date(iso), h);
  assert.equal(at("2026-12-18T03:35:00Z").phase, "PRE_OPEN"); // 09:05 IST Friday
  assert.equal(at("2026-12-18T03:45:00Z").phase, "OPEN"); // 09:15 IST
  assert.equal(at("2026-12-18T09:59:00Z").phase, "OPEN"); // 15:29 IST
  assert.equal(at("2026-12-18T10:00:00Z").phase, "CLOSED"); // 15:30 IST
  assert.equal(at("2026-12-19T05:00:00Z").phase, "CLOSED"); // Saturday
  const holiday = at("2026-12-18T05:00:00Z", ["2026-12-18"]);
  assert.equal(holiday.phase, "CLOSED");
  assert.equal(holiday.calendarLoaded, true);
  assert.equal(at("2026-12-18T05:00:00Z").calendarLoaded, false);
});

test("freshness: only a recent stream update during market hours is LIVE", () => {
  const open = { phase: "OPEN" };
  const now = Date.parse("2026-12-18T05:00:00Z");
  const q = (via, ageMs) => ({ via, receivedAt: new Date(now - ageMs).toISOString() });
  const f = (quote, feed, market = open) => freshness(quote, { feed: { state: feed }, market, now, staleAfterMs: 60000 }).status;
  assert.equal(f(q("stream", 1000), "CONNECTED"), "LIVE");
  assert.equal(f(q("stream", 61000), "CONNECTED"), "STALE");
  assert.equal(f(q("snapshot", 0), "CONNECTED"), "STALE"); // a REST snapshot is never labelled live
  assert.equal(f(q("stream", 1000), "RECONNECTING"), "DISCONNECTED");
  assert.equal(f(q("stream", 1000), "SESSION_REQUIRED"), "DISCONNECTED");
  assert.equal(f(q("stream", 1000), "CONNECTED", { phase: "CLOSED" }), "CLOSED");
  assert.equal(f(null, "CONNECTED"), "NO_DATA");
});

// Fake WebSocket that records what the client sends.
class FakeWS extends EventEmitter {
  static instances = [];
  constructor(url, opts) {
    super();
    this.url = url;
    this.opts = opts;
    this.readyState = 0;
    this.sent = [];
    FakeWS.instances.push(this);
  }
  send(m) {
    this.sent.push(m);
  }
  terminate() {
    this.readyState = 3;
  }
  open() {
    this.readyState = 1;
    this.emit("open");
  }
}

function manualTimers() {
  const list = [];
  return {
    list,
    setTimeout: (fn, ms) => (list.push({ fn, ms, once: true }), list.length),
    clearTimeout: (id) => id && (list[id - 1] = null),
    setInterval: (fn, ms) => (list.push({ fn, ms, once: false }), list.length),
    clearInterval: (id) => id && (list[id - 1] = null),
    fire(ms) {
      list.forEach((t, i) => {
        if (t && t.ms === ms) {
          if (t.once) list[i] = null;
          t.fn();
        }
      });
    },
  };
}

test("stream subscribes with auth headers, detects silence and reconnects with backoff", () => {
  FakeWS.instances = [];
  let clock = 0;
  const timers = manualTimers();
  let creds = { jwt: "jwt-1", apiKey: "k", clientCode: "A1234567", feedToken: "f-1" };
  const stream = createAngelStream({ getCredentials: () => creds, WebSocketImpl: FakeWS, now: () => clock, timers });
  const ticks = [];
  stream.on("tick", (t) => ticks.push(t));
  stream.setTokens(["2885"]);
  const ws = FakeWS.instances[0];
  assert.equal(ws.url, "wss://smartapisocket.angelone.in/smart-stream");
  assert.equal(ws.opts.headers.Authorization, "Bearer jwt-1");
  assert.equal(ws.opts.headers["x-feed-token"], "f-1");
  ws.open();
  assert.equal(stream.feedState().state, "CONNECTED");
  const sub = JSON.parse(ws.sent[0]);
  assert.deepEqual(sub.params, { mode: 2, tokenList: [{ exchangeType: 1, tokens: ["2885"] }] });
  assert.equal(sub.action, 1);

  ws.emit("message", tickBuffer(), true);
  ws.emit("message", Buffer.from("pong"), false); // text is never treated as a price
  ws.emit("message", tickBuffer({ token: "999" }), true); // unsubscribed token ignored
  assert.equal(ticks.length, 1);

  clock = 31000; // silence beyond 30 s
  timers.fire(5000);
  assert.equal(stream.feedState().state, "RECONNECTING");
  timers.fire(1000); // first backoff step
  assert.equal(FakeWS.instances.length, 2);
  FakeWS.instances[1].open();
  assert.equal(stream.feedState().state, "CONNECTED");
  assert.equal(JSON.parse(FakeWS.instances[1].sent[0]).action, 1, "resubscribes after reconnect");

  // Rejected stream auth stops retrying instead of hammering the broker.
  FakeWS.instances[1].emit("unexpected-response", {}, { statusCode: 401 });
  assert.equal(stream.feedState().state, "SESSION_REQUIRED");
  creds = null;
  stream.restart();
  assert.equal(FakeWS.instances.length, 2);
});

function providerHarness({ quoteReply } = {}) {
  FakeWS.instances = [];
  const angel = fakeAngel();
  let reply = quoteReply;
  const config = () => readConfig(baseEnv);
  const http = createAngelHttp({
    config,
    limiter: fastLimiter(),
    fetcher: async (url, opts) => (url.includes("/market/v1/quote") ? (reply instanceof Error ? Promise.reject(reply) : reply) : angel.fetcher(url, opts)),
  });
  const session = createAngelSession({ config, http });
  const instruments = createAngelInstruments({ config, fetcher: async () => assert.fail("no network in tests") });
  instruments._index([{ symbol: "RELIANCE", brokerSymbol: "RELIANCE-EQ", token: "2885", name: "RELIANCE", tickSize: 0.1, lotSize: 1 }], require("../broker/market/marketStatus").istParts(new Date()).ymd);
  const timers = manualTimers();
  const stream = createAngelStream({ getCredentials: () => session.streamCredentials(), WebSocketImpl: FakeWS, timers });
  const provider = createAngelMarketDataProvider({ session, instruments, stream, config });
  return { angel, session, provider, stream, setReply: (r) => (reply = r) };
}

test("quotes come only from the broker; failures and missing tokens are not filled in", async () => {
  const h = providerHarness({
    quoteReply: json(200, {
      status: true,
      data: { fetched: [{ symbolToken: "2885", tradingSymbol: "RELIANCE-EQ", ltp: 2500.5, close: 2475, exchFeedTime: "18-Dec-2026 10:30:00" }] },
    }),
  });
  await assert.rejects(h.provider.getQuotes(["RELIANCE"]), { code: "SESSION_REQUIRED" });
  await h.session.login({ pin: "1234", totp: "123456" });
  const [q] = await h.provider.getQuotes(["RELIANCE"]);
  assert.equal(q.lastPrice, 2500.5);
  assert.equal(q.change, 25.5);
  assert.equal(q.via, "snapshot");
  assert.equal(q.exchangeTime, "2026-12-18T05:00:00.000Z");
  h.setReply(json(200, { status: true, data: { fetched: [], unfetched: [{ symbolToken: "2885" }] } }));
  assert.deepEqual(await h.provider.getQuotes(["RELIANCE"]), []);
  h.setReply(new Error("timeout"));
  await assert.rejects(h.provider.getQuotes(["RELIANCE"]), { code: "UNKNOWN_OUTCOME" });
});

test("stream prices that disagree wildly with REST quotes disable the stream", async () => {
  const h = providerHarness({
    quoteReply: json(200, { status: true, data: { fetched: [{ symbolToken: "2885", ltp: 2500 }] } }),
  });
  await h.session.login({ pin: "1234", totp: "123456" });
  await h.provider.getQuotes(["RELIANCE"]);
  const quotes = [];
  h.provider.on("quote", (q) => quotes.push(q));
  await h.provider.setStreamSymbols(["RELIANCE"]);
  const ws = FakeWS.instances[FakeWS.instances.length - 1];
  ws.open();
  ws.emit("message", tickBuffer({ ltpPaise: 250100 }), true);
  await new Promise((r) => setImmediate(r));
  assert.equal(quotes.length, 1);
  assert.equal(quotes[0].lastPrice, 2501);
  ws.emit("message", tickBuffer({ ltpPaise: 25010000 }), true); // 100x: wrong scale
  await new Promise((r) => setImmediate(r));
  assert.equal(quotes.length, 1);
  assert.equal(h.provider.feedState().state, "ERROR");
});

test("hub labels stale and disconnected data instead of passing it off as live", async () => {
  const feed = { state: "CONNECTED", since: "", detail: null };
  const provider = new EventEmitter();
  Object.assign(provider, {
    source: { id: "stub" },
    feedState: () => feed,
    setStreamSymbols: async () => {},
    getQuotes: async () => {
      throw E.sessionRequired();
    },
  });
  let now = new Date("2026-12-18T05:00:00Z"); // 10:30 IST, market open
  const hub = createMarketDataHub({ provider, config: () => readConfig(baseEnv), now: () => now, timers: manualTimers() });
  const out = [];
  const res = { writeHead() {}, write: (s) => out.push(s) };
  const req = new EventEmitter();
  hub.attach(req, res, ["RELIANCE"]);
  await new Promise((r) => setImmediate(r));
  assert.ok(out.some((s) => s.startsWith("event: notice")), "snapshot failure is reported");
  assert.ok(!out.some((s) => s.startsWith("event: quote")), "no quote is invented when the snapshot fails");

  provider.emit("quote", { symbol: "RELIANCE", lastPrice: 2500, via: "stream", receivedAt: now.toISOString() });
  const last = () => JSON.parse(out.filter((s) => s.startsWith("event: quote")).pop().split("data: ")[1]);
  assert.equal(last().freshness.status, "LIVE");
  now = new Date(now.getTime() + 120000);
  assert.equal(hub.decorate({ via: "stream", receivedAt: "2026-12-18T05:00:00Z" }).freshness.status, "STALE");
  feed.state = "RECONNECTING";
  assert.equal(hub.decorate({ via: "stream", receivedAt: now.toISOString() }).freshness.status, "DISCONNECTED");
  req.emit("close");
});

// ---------------------------------------------------------------- orders

test("broker statuses map conservatively; accepted is never filled", () => {
  const m = (rawStatus, filledQuantity, quantity = 10) => mapBrokerStatus({ rawStatus, filledQuantity, quantity });
  assert.equal(m("open", 0), "PENDING");
  assert.equal(m("open pending", 0), "PENDING");
  assert.equal(m("after market order req received", 0), "PENDING");
  assert.equal(m("open", 3), "PARTIALLY_FILLED");
  assert.equal(m("complete", 10), "FILLED");
  assert.equal(m("complete", 4), "PARTIALLY_FILLED");
  assert.equal(m("complete", 0), "PENDING");
  assert.equal(m("rejected", 0), "REJECTED");
  assert.equal(m("cancelled", 2), "CANCELLED");
  assert.equal(m("something new", 0), "PENDING");
});

function orderHarness(over = {}) {
  const env = {
    ...baseEnv,
    ANGEL_SMARTAPI_ALLOW_ORDERS: "true",
    ANGEL_SMARTAPI_MAX_QTY: "10",
    ANGEL_SMARTAPI_MAX_ORDER_INR: "30000",
    ...over.env,
  };
  let clock = new Date("2026-12-18T05:00:00Z");
  const book = [];
  const calls = { place: 0, verify: 0, list: 0 };
  const executor = {
    id: "angel-one",
    ownerOk: true,
    verifyOwner: async () => {
      calls.verify++;
      if (executor.sessionError) throw executor.sessionError;
      if (!executor.ownerOk) throw E.accountMismatch();
      return { clientCode: "A1234567", masked: "A1****67" };
    },
    estimateCharges: async () => ({ total: 15.42, breakup: [{ name: "STT", amount: 2.5 }], source: "broker" }),
    getHolding: async () => ({ quantity: executor.holding ?? 0 }),
    placeLimitOrder: async (o, tag) => {
      calls.place++;
      await new Promise((r) => setImmediate(r));
      return executor.onPlace(o, tag);
    },
    onPlace: (o, tag) => {
      book.push({ brokerOrderId: "B" + calls.place, tag, symbol: o.symbol, side: o.side, quantity: o.quantity, rawStatus: "open", filledQuantity: 0 });
      return { brokerOrderId: "B" + calls.place, uniqueOrderId: "U" + calls.place };
    },
    listOrders: async () => {
      calls.list++;
      if (executor.listError) throw executor.listError;
      return book.map((b) => ({ ...b }));
    },
  };
  const store = over.store || createMemoryOrderStore();
  const make = () =>
    createOrderService({
      config: () => readConfig(env),
      store,
      executor,
      instruments: {
        resolve: async (s) => {
          if (s !== "RELIANCE") throw E.notFound("unknown");
          return { symbol: "RELIANCE", brokerSymbol: "RELIANCE-EQ", token: "2885", name: "RELIANCE", tickSize: 0.1 };
        },
      },
      marketData: { getQuotes: async () => [{ symbol: "RELIANCE", lastPrice: 2500, upperCircuit: 2750, lowerCircuit: 2250, exchangeTime: null, receivedAt: clock.toISOString(), source: {} }] },
      marketStatus: () => nseMarketStatus(clock, ["2026-01-26"]),
      now: () => clock,
      sleep: async () => {},
    });
  return { svc: make(), make, store, book, calls, executor, advance: (ms) => (clock = new Date(clock.getTime() + ms)) };
}
const BUY = { symbol: "RELIANCE", side: "BUY", quantity: 2, price: "2500.10" };
const confirmBody = (r) => ({ reviewHash: r.reviewHash, confirmation: r.confirmationPhrase });

test("read-only by default: no review or order without the server-side opt-in", async () => {
  const h = orderHarness({ env: { ANGEL_SMARTAPI_ALLOW_ORDERS: "false" } });
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "ORDERS_DISABLED" });
  const prod = orderHarness({ env: { NODE_ENV: "production" } });
  await assert.rejects(prod.svc.preview("OWNER1", BUY), { code: "ORDERS_DISABLED" });
  const nocaps = orderHarness({ env: { ANGEL_SMARTAPI_MAX_QTY: "" } });
  await assert.rejects(nocaps.svc.preview("OWNER1", BUY), { code: "NOT_CONFIGURED" });
  assert.equal(h.calls.place + prod.calls.place + nocaps.calls.place, 0);
});

test("review enforces caps, tick size, circuit band, ownership and holdings", async () => {
  const h = orderHarness();
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, quantity: 11 }), /maximum/);
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, quantity: 1.5 }), { code: "VALIDATION" });
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, price: "2500.15" }), /tick size/);
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, quantity: 10, price: "3100.00" }), /maximum|circuit/);
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, price: "2800.00" }), /upper circuit/);
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, side: "SHORT" }), { code: "VALIDATION" });
  await assert.rejects(h.svc.preview("OWNER1", { ...BUY, side: "SELL" }), /holdings/);
  h.executor.ownerOk = false;
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "ACCOUNT_MISMATCH" });
  h.executor.ownerOk = true;
  h.executor.sessionError = E.sessionExpired("AG8002");
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "SESSION_EXPIRED" });
  h.executor.sessionError = null;

  const r = await h.svc.preview("OWNER1", BUY);
  assert.equal(r.state, "REVIEW");
  assert.equal(r.account, "A1****67");
  assert.equal(r.exchange, "NSE");
  assert.equal(r.price, "2500.10");
  assert.equal(r.orderValue, 5000.2);
  assert.equal(r.estimatedCharges, 15.42);
  assert.equal(r.confirmationPhrase, "BUY 2 RELIANCE");
  assert.equal(h.calls.place, 0, "a review never sends anything");
});

test("confirmation must be fresh, exact and for the reviewed details", async () => {
  const h = orderHarness();
  const r = await h.svc.preview("OWNER1", BUY);
  await assert.rejects(h.svc.confirm("OWNER1", r.id, { reviewHash: r.reviewHash, confirmation: "yes" }), /Type exactly/);
  await assert.rejects(h.svc.confirm("OWNER1", r.id, { reviewHash: "x".repeat(64), confirmation: r.confirmationPhrase }), /changed/);
  await assert.rejects(h.svc.confirm("SOMEONE", r.id, confirmBody(r)), { code: "NOT_FOUND" });
  h.advance(61000);
  await assert.rejects(h.svc.confirm("OWNER1", r.id, confirmBody(r)), /expired/);
  assert.equal((await h.svc.get("OWNER1", r.id)).state, "EXPIRED");
  assert.equal(h.calls.place, 0);
});

test("double taps and concurrent confirms send exactly one order", async () => {
  const h = orderHarness();
  const r = await h.svc.preview("OWNER1", BUY);
  const results = await Promise.all(Array.from({ length: 6 }, () => h.svc.confirm("OWNER1", r.id, confirmBody(r)).catch((e) => e)));
  assert.equal(h.calls.place, 1);
  assert.ok(results.every((x) => !(x instanceof Error) || x.code === "BLOCKED"));
  const after = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(after.state, "PENDING");
  assert.equal(after.brokerOrderId, "B1");
  assert.equal(h.calls.place, 1);

  // Two separately reviewed orders confirmed at the same moment: each is sent at most once
  // and never while the other one's submission is still open.
  const h2 = orderHarness();
  let open = 0;
  let maxOpen = 0;
  h2.executor.placeLimitOrder = async (o, tag) => {
    h2.calls.place++;
    open++;
    maxOpen = Math.max(maxOpen, open);
    for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r));
    open--;
    h2.book.push({ brokerOrderId: "X" + tag, tag, symbol: o.symbol, side: o.side, quantity: o.quantity, rawStatus: "open", filledQuantity: 0 });
    return { brokerOrderId: "X" + tag, uniqueOrderId: null };
  };
  const a = await h2.svc.preview("OWNER1", BUY);
  const b = await h2.svc.preview("OWNER1", BUY);
  const out = await Promise.all(
    [a, b, a, b].map((x) => h2.svc.confirm("OWNER1", x.id, confirmBody(x)).catch((e) => e))
  );
  assert.equal(maxOpen, 1, "submissions never overlap");
  assert.ok(h2.calls.place <= 2, "each review is sent at most once");
  assert.ok(out.every((x) => !(x instanceof Error) || x.code === "BLOCKED"));
});

test("accepted orders stay PENDING until broker records show fills; partial fills are shown", async () => {
  const h = orderHarness();
  const r = await h.svc.preview("OWNER1", { ...BUY, quantity: 10, price: "2500.00" });
  const placed = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(placed.state, "PENDING");
  h.book[0].filledQuantity = 4;
  await h.svc.refresh("OWNER1");
  let o = await h.svc.get("OWNER1", r.id);
  assert.equal(o.state, "PARTIALLY_FILLED");
  assert.equal(o.filledQuantity, 4);
  h.book[0].rawStatus = "complete";
  h.book[0].filledQuantity = 10;
  h.book[0].averagePrice = 2499.9;
  await h.svc.refresh("OWNER1");
  o = await h.svc.get("OWNER1", r.id);
  assert.equal(o.state, "FILLED");
  assert.equal(o.averagePrice, 2499.9);
});

test("broker rejections are recorded and do not block the next order", async () => {
  const h = orderHarness();
  h.executor.onPlace = () => {
    throw E.upstream("RMS: insufficient funds", "AB4008");
  };
  const r = await h.svc.preview("OWNER1", BUY);
  const o = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(o.state, "REJECTED");
  assert.match(o.brokerMessage, /insufficient funds/);
  assert.equal(h.calls.place, 1);
  assert.equal((await h.svc.list("OWNER1")).blockedBy, null);

  // Accepted, then rejected by the broker's risk checks afterwards.
  const h2 = orderHarness();
  const r2 = await h2.svc.preview("OWNER1", BUY);
  await h2.svc.confirm("OWNER1", r2.id, confirmBody(r2));
  Object.assign(h2.book[0], { rawStatus: "rejected", message: "Margin shortfall" });
  await h2.svc.refresh("OWNER1");
  const o2 = await h2.svc.get("OWNER1", r2.id);
  assert.equal(o2.state, "REJECTED");
  assert.equal(o2.brokerMessage, "Margin shortfall");
});

test("timeout: reconciliation by ordertag settles the order without resending", async () => {
  const h = orderHarness();
  h.executor.onPlace = (o, tag) => {
    h.book.push({ brokerOrderId: "B77", tag, symbol: o.symbol, side: o.side, quantity: o.quantity, rawStatus: "open", filledQuantity: 0 });
    throw E.unknownOutcome("No response from Angel One");
  };
  const r = await h.svc.preview("OWNER1", BUY);
  const o = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(o.state, "PENDING");
  assert.equal(o.brokerOrderId, "B77");
  assert.equal(h.calls.place, 1);
});

test("timeout that cannot be reconciled is UNCONFIRMED and blocks retries and new orders", async () => {
  const h = orderHarness();
  let reachedBroker = false;
  h.executor.onPlace = () => {
    reachedBroker = true; // the broker may or may not have the order; it is not in the book yet
    throw E.unknownOutcome("No response from Angel One");
  };
  const r = await h.svc.preview("OWNER1", BUY);
  const o = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.ok(reachedBroker);
  assert.equal(o.state, "UNCONFIRMED");
  assert.equal(o.needsAttention, true);

  // Same order: no automatic retry.
  assert.equal((await h.svc.confirm("OWNER1", r.id, confirmBody(r))).state, "UNCONFIRMED");
  assert.equal(h.calls.place, 1);
  // New order: blocked while the outcome is unknown.
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "BLOCKED" });
  assert.equal((await h.svc.list("OWNER1")).blockedBy, r.id);

  // Later the order shows up in the broker's book: reconciliation settles it.
  h.book.push({ brokerOrderId: "B9", tag: r.id, symbol: "RELIANCE", side: "BUY", quantity: 2, rawStatus: "complete", filledQuantity: 2 });
  const settled = await h.svc.reconcile("OWNER1", r.id);
  assert.equal(settled.state, "FILLED");
  assert.equal((await h.svc.list("OWNER1")).blockedBy, null);
  assert.equal(h.calls.place, 1);
});

test("owner acknowledgement unblocks new orders but never resends the unknown one", async () => {
  const h = orderHarness();
  h.executor.onPlace = () => {
    throw E.unknownOutcome("No response");
  };
  const r = await h.svc.preview("OWNER1", BUY);
  await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  await assert.rejects(h.svc.acknowledge("OWNER1", r.id, { confirmation: "ok" }), /Type exactly/);
  const acked = await h.svc.acknowledge("OWNER1", r.id, { confirmation: ACK_PHRASE });
  assert.equal(acked.state, "UNCONFIRMED");
  assert.equal(acked.needsAttention, false);
  h.executor.onPlace = (o, tag) => ({ brokerOrderId: "N1", uniqueOrderId: null });
  const next = await h.svc.preview("OWNER1", BUY);
  assert.equal(next.state, "REVIEW");
  assert.equal(h.calls.place, 1);
});

test("session expiring during submission fails closed (unconfirmed, blocked)", async () => {
  const h = orderHarness();
  h.executor.onPlace = () => {
    h.executor.listError = E.sessionRequired();
    throw E.sessionExpired("AG8002");
  };
  const r = await h.svc.preview("OWNER1", BUY);
  const o = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(o.state, "UNCONFIRMED");
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "BLOCKED" });
  // After logging in again, reconciliation can confirm the broker never took it.
  h.executor.listError = null;
  assert.equal((await h.svc.reconcile("OWNER1", r.id)).state, "REJECTED");
  assert.equal(h.calls.place, 1);
});

test("an order left SUBMITTING by a crash is reconciled after restart, not resent", async () => {
  const store = createMemoryOrderStore();
  const h = orderHarness({ store });
  const r = await h.svc.preview("OWNER1", BUY);
  // Simulate a crash right after the SUBMITTING record was written.
  await store.acquireLock(r.id);
  await store.transition(r.id, ["REVIEW"], { state: "SUBMITTING", submittedAt: new Date().toISOString() });
  const restarted = h.make();
  await assert.rejects(restarted.preview("OWNER1", BUY), { code: "BLOCKED" });
  assert.equal((await restarted.confirm("OWNER1", r.id, confirmBody(r))).state, "SUBMITTING");
  h.book.push({ brokerOrderId: "B5", tag: r.id, symbol: "RELIANCE", side: "BUY", quantity: 2, rawStatus: "open", filledQuantity: 0 });
  assert.equal((await restarted.reconcile("OWNER1", r.id)).state, "PENDING");
  assert.equal(h.calls.place, 0);
});

test("a database failure after broker acceptance keeps the order blocked until reconciled", async () => {
  const store = createMemoryOrderStore();
  const realTransition = store.transition;
  let failNext = true;
  store.transition = async (id, from, patch) => {
    if (patch.state === "PENDING" && failNext) {
      failNext = false;
      throw Object.assign(new Error("db down"), { code: "PROTOCOL_CONNECTION_LOST" });
    }
    return realTransition(id, from, patch);
  };
  const h = orderHarness({ store });
  const r = await h.svc.preview("OWNER1", BUY);
  const o = await h.svc.confirm("OWNER1", r.id, confirmBody(r));
  assert.equal(o.state, "PENDING", "the follow-up order-book refresh settles it");
  assert.equal(o.brokerOrderId, "B1");
  assert.equal(h.calls.place, 1);
  assert.equal((await h.svc.list("OWNER1")).blockedBy, null);
});

test("the kill switch stops new reviews and confirmations immediately", async () => {
  const h = orderHarness();
  const r = await h.svc.preview("OWNER1", BUY);
  h.svc.disableLiveOrders();
  await assert.rejects(h.svc.confirm("OWNER1", r.id, confirmBody(r)), { code: "ORDERS_DISABLED" });
  await assert.rejects(h.svc.preview("OWNER1", BUY), { code: "ORDERS_DISABLED" });
  assert.equal(h.svc.liveState().enabled, false);
  assert.equal(h.calls.place, 0);
});

// Optional: run the same concurrency checks against a real MySQL/MariaDB with the migration
// applied. Set TEST_MYSQL_SOCKET or TEST_MYSQL_HOST (plus TEST_MYSQL_PORT, TEST_MYSQL_USER,
// TEST_MYSQL_PASSWORD) and TEST_MYSQL_DB, naming a throwaway database, to enable.
const testMysqlTarget = process.env.TEST_MYSQL_SOCKET
  ? { socketPath: process.env.TEST_MYSQL_SOCKET }
  : process.env.TEST_MYSQL_HOST
    ? { host: process.env.TEST_MYSQL_HOST, port: Number(process.env.TEST_MYSQL_PORT) || 3306 }
    : null;
test("MySQL store: compare-and-set and the submission lock hold under concurrency", { skip: !testMysqlTarget }, async () => {
  const mysql = require("mysql");
  const pool = mysql.createPool({ ...testMysqlTarget, user: process.env.TEST_MYSQL_USER || "root", password: process.env.TEST_MYSQL_PASSWORD, database: process.env.TEST_MYSQL_DB, connectionLimit: 8 });
  const { createMysqlOrderStore } = require("../broker/orders/orderStore");
  const store = createMysqlOrderStore(pool);
  const sql = (s) => new Promise((ok, fail) => pool.query(s, (e, r) => (e ? fail(e) : ok(r))));
  // Only ever wipe a throwaway database.
  assert.match(process.env.TEST_MYSQL_DB || "", /test/i, "TEST_MYSQL_DB must name a throwaway test database");
  await sql("DELETE FROM broker_order_events");
  await sql("DELETE FROM broker_orders");
  await sql("UPDATE broker_submit_lock SET holder = NULL, taken_at = NULL WHERE id = 1");
  try {
    const h = orderHarness({ store });
    const r = await h.svc.preview("OWNER1", BUY);
    const results = await Promise.all(Array.from({ length: 8 }, () => h.svc.confirm("OWNER1", r.id, confirmBody(r)).catch((e) => e)));
    assert.equal(h.calls.place, 1);
    assert.ok(results.every((x) => !(x instanceof Error) || x.code === "BLOCKED"));
    const stored = await h.svc.get("OWNER1", r.id);
    assert.equal(stored.state, "PENDING");
    assert.equal(stored.brokerOrderId, "B1");
    assert.equal(await store.lockHolder(), null);
  } finally {
    await new Promise((res) => pool.end(res));
  }
});
