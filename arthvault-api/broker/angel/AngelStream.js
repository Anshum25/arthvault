"use strict";
const { EventEmitter } = require("node:events");

/*
 * SmartAPI WebSocket 2.0 ("SmartStream") client for NSE cash-market quotes.
 * URL, auth headers, subscribe format, text "ping" heartbeat and the little-endian binary
 * layout follow Angel One's official SDKs (smartapi-python smartWebSocketV2.py and
 * smartapi-javascript websocket2.0.js).
 */
const STREAM_URL = "wss://smartapisocket.angelone.in/smart-stream";
const NSE_CM = 1;
const MODE_QUOTE = 2;
const PING_MS = 10000;
const SILENCE_MS = 30000; // no message (data or pong) for this long => reconnect
const BACKOFF_MS = [1000, 2000, 5000, 10000, 20000, 30000, 60000];

// Prices on the stream are integers in paise for NSE cash market; convert to rupees.
function parseTick(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 51) return null;
  const mode = buf.readUInt8(0);
  const exchangeType = buf.readUInt8(1);
  const end = buf.indexOf(0, 2);
  const token = buf.toString("ascii", 2, end > 2 && end < 27 ? end : 27).trim();
  const p = (off) => Number(buf.readBigInt64LE(off)) / 100;
  let ts = Number(buf.readBigInt64LE(35));
  if (ts > 0 && ts < 1e12) ts *= 1000; // tolerate seconds
  const tick = {
    mode,
    exchangeType,
    token,
    sequence: Number(buf.readBigInt64LE(27)),
    exchangeTime: ts > 0 ? new Date(ts).toISOString() : null,
    lastPrice: p(43),
  };
  if (mode >= MODE_QUOTE && buf.length >= 123) {
    tick.lastQuantity = Number(buf.readBigInt64LE(51));
    tick.averagePrice = p(59);
    tick.volume = Number(buf.readBigInt64LE(67));
    tick.totalBuyQuantity = buf.readDoubleLE(75);
    tick.totalSellQuantity = buf.readDoubleLE(83);
    tick.open = p(91);
    tick.high = p(99);
    tick.low = p(107);
    tick.previousClose = p(115);
  }
  return tick;
}

function createAngelStream({ getCredentials, WebSocketImpl, now = Date.now, timers = globalThis, maxTokens = 200 }) {
  const events = new EventEmitter();
  let ws = null;
  let wanted = new Set(); // tokens we want
  let sent = new Set(); // tokens subscribed on the current socket
  let state = { state: "DISCONNECTED", since: now(), detail: null, lastMessageAt: null };
  let attempt = 0;
  let pingTimer = null;
  let watchdog = null;
  let retryTimer = null;
  let stopped = true;

  function setState(s, detail = null) {
    if (state.state === s && state.detail === detail) return;
    state = { ...state, state: s, since: now(), detail };
    events.emit("feed", feedState());
  }
  function feedState() {
    return {
      state: state.state,
      since: new Date(state.since).toISOString(),
      detail: state.detail,
      lastMessageAt: state.lastMessageAt ? new Date(state.lastMessageAt).toISOString() : null,
    };
  }

  function clearTimers() {
    if (pingTimer) timers.clearInterval(pingTimer);
    if (watchdog) timers.clearInterval(watchdog);
    if (retryTimer) timers.clearTimeout(retryTimer);
    pingTimer = watchdog = retryTimer = null;
  }

  function send(action, tokens) {
    if (!ws || ws.readyState !== 1 || tokens.length === 0) return;
    ws.send(
      JSON.stringify({
        correlationID: "av" + String(now() % 1e8).padStart(8, "0"),
        action,
        params: { mode: MODE_QUOTE, tokenList: [{ exchangeType: NSE_CM, tokens }] },
      })
    );
  }

  function sync() {
    const add = [...wanted].filter((t) => !sent.has(t));
    const remove = [...sent].filter((t) => !wanted.has(t));
    send(0, remove);
    remove.forEach((t) => sent.delete(t));
    send(1, add);
    add.forEach((t) => sent.add(t));
  }

  function scheduleReconnect(reason) {
    if (stopped || retryTimer) return;
    const delay = BACKOFF_MS[Math.min(attempt, BACKOFF_MS.length - 1)];
    attempt++;
    setState("RECONNECTING", `${reason}; retry in ${Math.round(delay / 1000)}s`);
    retryTimer = timers.setTimeout(() => {
      retryTimer = null;
      connect();
    }, delay);
  }

  function teardown() {
    clearTimers();
    if (ws) {
      const old = ws;
      ws = null;
      old.removeAllListeners && old.removeAllListeners();
      try {
        old.terminate ? old.terminate() : old.close();
      } catch {}
    }
    sent = new Set();
  }

  function connect() {
    if (stopped) return;
    if (wanted.size === 0) {
      teardown();
      setState("DISCONNECTED", "No symbols subscribed");
      return;
    }
    const creds = getCredentials();
    if (!creds) {
      teardown();
      setState("SESSION_REQUIRED", "Connect your Angel One session");
      return;
    }
    teardown();
    setState(attempt ? "RECONNECTING" : "CONNECTING");
    const socket = new WebSocketImpl(STREAM_URL, {
      headers: {
        Authorization: "Bearer " + creds.jwt,
        "x-api-key": creds.apiKey,
        "x-client-code": creds.clientCode,
        "x-feed-token": creds.feedToken,
      },
      handshakeTimeout: 10000,
    });
    ws = socket;
    const alive = () => {
      state.lastMessageAt = now();
    };
    socket.on("open", () => {
      if (ws !== socket) return;
      attempt = 0;
      alive();
      setState("CONNECTED");
      sync();
      pingTimer = timers.setInterval(() => socket.readyState === 1 && socket.send("ping"), PING_MS);
      watchdog = timers.setInterval(() => {
        if (now() - state.lastMessageAt > SILENCE_MS) {
          teardown();
          scheduleReconnect("Feed went silent");
        }
      }, 5000);
    });
    socket.on("message", (data, isBinary) => {
      if (ws !== socket) return;
      alive();
      if (!isBinary) return; // "pong" or JSON error text; never treated as a price
      const tick = parseTick(Buffer.isBuffer(data) ? data : Buffer.from(data));
      if (tick && tick.exchangeType === NSE_CM && wanted.has(tick.token)) events.emit("tick", tick);
    });
    socket.on("unexpected-response", (req, res) => {
      if (ws !== socket) return;
      const code = res && res.statusCode;
      teardown();
      if (code === 401 || code === 403) {
        // Do not hammer the broker with a rejected session.
        setState("SESSION_REQUIRED", "Stream login rejected; connect the session again");
        events.emit("auth-rejected");
      } else scheduleReconnect("Stream handshake failed");
    });
    socket.on("error", () => {
      if (ws !== socket) return;
      teardown();
      scheduleReconnect("Stream error");
    });
    socket.on("close", () => {
      if (ws !== socket) return;
      teardown();
      scheduleReconnect("Stream closed");
    });
  }

  return {
    on: (ev, fn) => events.on(ev, fn),
    feedState,
    setTokens(tokens) {
      wanted = new Set([...tokens].slice(0, maxTokens));
      if (wanted.size === 0) {
        stopped = true;
        teardown();
        setState("DISCONNECTED", "No symbols subscribed");
        return;
      }
      if (stopped) {
        stopped = false;
        attempt = 0;
        connect();
      } else if (ws && ws.readyState === 1) sync();
      else if (!ws && !retryTimer) connect();
    },
    // After a new login: drop any old socket and connect with the new credentials.
    restart() {
      if (wanted.size === 0) return;
      stopped = false;
      attempt = 0;
      connect();
    },
    stop(detail) {
      stopped = true;
      teardown();
      setState("SESSION_REQUIRED", detail || "Connect your Angel One session");
    },
  };
}

module.exports = { createAngelStream, parseTick, STREAM_URL };
