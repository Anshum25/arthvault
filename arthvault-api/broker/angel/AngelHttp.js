"use strict";
const { E, BrokerError } = require("../errors");

// SmartAPI REST transport (endpoints as in Angel One's official SDKs, smartapi-python and
// smartapi-javascript). Credentials and tokens stay in this process: they are never logged,
// returned to the browser or written to disk.
const ROOT = "https://apiconnect.angelone.in";
const PATHS = {
  login: "/rest/auth/angelbroking/user/v1/loginByPassword",
  profile: "/rest/secure/angelbroking/user/v1/getProfile",
  logout: "/rest/secure/angelbroking/user/v1/logout",
  quote: "/rest/secure/angelbroking/market/v1/quote/",
  candles: "/rest/secure/angelbroking/historical/v1/getCandleData",
  placeOrder: "/rest/secure/angelbroking/order/v1/placeOrder",
  orderBook: "/rest/secure/angelbroking/order/v1/getOrderBook",
  orderDetails: "/rest/secure/angelbroking/order/v1/details/",
  charges: "/rest/secure/angelbroking/brokerage/v1/estimateCharges",
  holdings: "/rest/secure/angelbroking/portfolio/v1/getHolding",
};
// Broker error codes that mean the session token is invalid, expired or missing.
const SESSION_CODES = new Set(["AG8001", "AG8002", "AG8003", "AB8050", "AB8051", "AB1010"]);

function createAngelHttp({ config, limiter, fetcher = globalThis.fetch, timeoutMs = 10000 }) {
  async function call(key, { jwt, body, method = "POST", suffix = "", allowNullData = false, timeout = timeoutMs }) {
    const cfg = config();
    if (!cfg.apiKey) throw E.config("ANGEL_SMARTAPI_KEY is not set on the server");
    if (typeof fetcher !== "function") throw E.config("Node.js 18 or later is required");
    const headers = {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-UserType": "USER",
      "X-SourceID": "WEB",
      "X-PrivateKey": cfg.apiKey,
      "X-ClientLocalIP": cfg.localIp,
      "X-ClientPublicIP": cfg.publicIp,
      "X-MACAddress": cfg.macAddress,
    };
    if (jwt) headers.Authorization = "Bearer " + jwt;
    for (const k of Object.keys(headers)) if (!headers[k]) delete headers[k];

    return limiter.schedule(key, async () => {
      let response;
      try {
        response = await fetcher(ROOT + PATHS[key] + suffix, {
          method,
          headers,
          redirect: "error",
          signal: AbortSignal.timeout(timeout),
          body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
        });
      } catch {
        // Timeout or network failure: we do not know whether the broker acted on it.
        throw E.unknownOutcome("No response from Angel One");
      }
      if (response.status === 429) throw E.rateLimited();
      let payload;
      try {
        payload = await response.json();
      } catch {
        if (response.status === 401 || response.status === 403) throw E.sessionExpired(null);
        throw E.unknownOutcome("Angel One returned an unreadable response");
      }
      const code = payload && payload.errorcode ? String(payload.errorcode) : null;
      if (code && SESSION_CODES.has(code)) throw E.sessionExpired(code);
      if (response.status === 401 || response.status === 403) {
        throw new BrokerError("FORBIDDEN", "Angel One refused the request (session, API key or registered static IP)", {
          status: 403,
          brokerCode: code,
        });
      }
      if (response.status >= 500) throw E.unknownOutcome("Angel One server error " + response.status);
      if (!payload || payload.status !== true) {
        throw E.upstream(brokerMessage(payload) || "Angel One rejected the request", code);
      }
      if (payload.data == null && !allowNullData) throw E.upstream("Angel One returned no data", code);
      return payload.data;
    });
  }
  return { call, PATHS };
}

// Broker messages are short human text; cap length and strip anything token-like.
function brokerMessage(payload) {
  const m = payload && typeof payload.message === "string" ? payload.message : "";
  return m.replace(/[A-Za-z0-9_-]{24,}/g, "[redacted]").slice(0, 200);
}

module.exports = { createAngelHttp, PATHS, SESSION_CODES, ROOT };
