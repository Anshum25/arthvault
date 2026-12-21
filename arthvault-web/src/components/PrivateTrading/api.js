import axios from "axios";

// Talks only to our own API. Broker credentials and tokens never reach the browser.
export const BASE = (process.env.REACT_APP_REQUEST_BASE_URL || "/api/v1").replace(/\/$/, "");
const http = axios.create({ baseURL: BASE, withCredentials: true, timeout: 20000 });
const ROOT = "/private-smartapi";
const INTENT = { headers: { "X-ArthVault-Intent": "private-smartapi" } };

export class ApiError extends Error {
  constructor(message, code, status, unknownOutcome = false) {
    super(message);
    this.code = code;
    this.status = status;
    // True when the request may or may not have reached the server (timeout, network).
    this.unknownOutcome = unknownOutcome;
  }
}

function unwrap(promise) {
  return promise.then(
    ({ data }) => {
      // The app's auth middleware answers some failures with HTTP 200 + error:true.
      if (!data || data.error || !("data" in data)) {
        throw new ApiError((data && data.message) || "Request failed", data && data.code, 200);
      }
      return data.data;
    },
    (err) => {
      const body = err.response && err.response.data;
      if (body && body.message) throw new ApiError(body.message, body.code, err.response.status, body.code === "UNKNOWN_OUTCOME");
      throw new ApiError("No response from the server", "NETWORK", 0, true);
    }
  );
}

const get = (path, params) => unwrap(http.get(ROOT + path, { params }));
const post = (path, body, opts = {}) => unwrap(http.post(ROOT + path, body || {}, { ...INTENT, ...opts }));

export const api = {
  capabilities: () => get(""),
  login: (pin, totp) => post("/session/login", { pin, totp }),
  logout: () => post("/session/logout"),
  account: () => get("/account"),
  search: (q) => get("/market/search", { q }),
  quotes: (symbols) => get("/market/quotes", { symbols: symbols.join(",") }),
  candles: (symbol, range) => get("/market/candles", { symbol, range }),
  streamUrl: (symbols) => `${BASE}${ROOT}/market/stream?symbols=${encodeURIComponent(symbols.join(","))}`,
  orders: () => get("/orders"),
  refreshOrders: () => post("/orders/refresh"),
  order: (id) => get("/orders/" + encodeURIComponent(id)),
  preview: (o) => post("/orders/preview", o),
  // Placement can take a while; allow for broker latency plus reconciliation.
  confirm: (id, body) => post("/orders/" + encodeURIComponent(id) + "/confirm", body, { timeout: 90000 }),
  reconcile: (id) => post("/orders/" + encodeURIComponent(id) + "/reconcile"),
  acknowledge: (id, confirmation) => post("/orders/" + encodeURIComponent(id) + "/acknowledge", { confirmation }),
  disableLive: () => post("/live/disable"),
};

// Existing ArthVault watchlist storage (shared with the rest of the app).
export const watchlistApi = {
  async load() {
    const { data } = await http.get("/fetch_watchlist");
    if (!data || data.error || !Array.isArray(data.watchlist)) throw new ApiError((data && data.message) || "Watchlist unavailable");
    return data.watchlist.map((w) => String(w.symbol || "").toUpperCase()).filter(Boolean);
  },
  async save(symbols) {
    const { data } = await http.post("/push_watchlist", { watchlist: symbols.map((symbol, i) => ({ symbol, id: i + 1 })) });
    if (!data || data.error) throw new ApiError((data && data.message) || "Could not save the watchlist");
  },
};

export const fmt = {
  inr: (n) => (typeof n === "number" && Number.isFinite(n) ? "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"),
  num: (n) => (typeof n === "number" && Number.isFinite(n) ? n.toLocaleString("en-IN") : "—"),
  pct: (n) => (typeof n === "number" && Number.isFinite(n) ? (n > 0 ? "+" : "") + n.toFixed(2) + "%" : "—"),
  time: (iso) => (iso ? new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }) + " IST" : "—"),
  dateTime: (iso) =>
    iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: false, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—",
  age: (ms) => (ms == null ? "" : ms < 60000 ? Math.round(ms / 1000) + "s" : Math.round(ms / 60000) + "m"),
};
