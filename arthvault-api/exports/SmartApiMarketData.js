"use strict";
// SUPERSEDED: not used by the app. The live integration is in broker/ (see SMARTAPI_PRIVATE.md).
// Kept only because test/smartapi-private.test.js still exercises it; safe to delete with that test.

// Private, read-only SmartAPI transport. Keep the API key and JWT on the server.
class SmartApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function createSmartApiMarketData({ env = process.env, fetcher = globalThis.fetch } = {}) {
  const root = "https://apiconnect.angelone.in/rest/secure/angelbroking/";
  async function request(path, body, method = "POST", nullAllowed = false) {
    const apiKey = env.ANGEL_SMARTAPI_KEY;
    const accessToken = env.ANGEL_SMARTAPI_ACCESS_TOKEN;
    if (!apiKey || !accessToken) throw new SmartApiError(503, "SmartAPI session is not configured");
    if (typeof fetcher !== "function") throw new SmartApiError(503, "SmartAPI requires Node.js 18 or later");
    let response;
    let payload;
    try {
      response = await fetcher(root + path, {
        method,
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: Object.fromEntries(Object.entries({
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + accessToken,
          "X-PrivateKey": apiKey,
          "X-UserType": "USER",
          "X-SourceID": "WEB",
          "X-ClientLocalIP": env.ANGEL_SMARTAPI_LOCAL_IP || "127.0.0.1",
          "X-ClientPublicIP": env.ANGEL_SMARTAPI_PUBLIC_IP,
          "X-MACAddress": env.ANGEL_SMARTAPI_MAC_ADDRESS,
        }).filter(([, value]) => value != null && value !== "")),
        body: method === "GET" ? undefined : JSON.stringify(body),
      });
      if (response.status === 401 || response.status === 403) {
        throw new SmartApiError(503, "SmartAPI rejected the session or server IP");
      }
      if (response.status === 429) throw new SmartApiError(429, "SmartAPI rate limit reached");
      payload = await response.json();
    } catch (err) {
      if (err instanceof SmartApiError) throw err;
      throw new SmartApiError(502, "SmartAPI data is temporarily unavailable");
    }
    if (!response.ok || payload.status !== true || (!nullAllowed && payload.data == null)) {
      if (["AG8001", "AG8002", "AG8003"].includes(payload.errorcode)) {
        throw new SmartApiError(503, "SmartAPI session expired or was rejected");
      }
      throw new SmartApiError(502, "SmartAPI did not return market data");
    }
    return payload.data;
  }

  function tokenOf(value) {
    if (typeof value !== "string" || !/^\d{1,12}$/.test(value)) {
      throw new SmartApiError(400, "A valid NSE instrument token is required");
    }
    return value;
  }

  return {
    profile: () => request("user/v1/getProfile", undefined, "GET"),
    orderBook: async () => (await request("order/v1/getOrderBook", undefined, "GET", true)) || [],
    placeLimitOrder: (body) => request("order/v1/placeOrder", body),
    async findEquity(symbol) {
      if (typeof symbol !== "string" || !/^[A-Z0-9&.-]{1,30}$/i.test(symbol)) {
        throw new SmartApiError(400, "Enter an NSE stock symbol");
      }
      const input = symbol.toUpperCase();
      const expected = input.endsWith("-EQ") ? input : input + "-EQ";
      const matches = await request("order/v1/searchScrip", {exchange:"NSE",searchscrip:input.replace(/-EQ$/, "")});
      const match = Array.isArray(matches) && matches.find((item) => item.exchange === "NSE" && item.tradingsymbol === expected);
      if (!match) throw new SmartApiError(404, "No matching NSE EQ instrument");
      return {symbol: expected, token: tokenOf(String(match.symboltoken))};
    },
    async quote(token) {
      const symbolToken = tokenOf(token);
      const data = await request("market/v1/quote/", { mode: "FULL", exchangeTokens: { NSE: [symbolToken] } });
      const result = data.fetched?.find((item) => String(item.symbolToken) === symbolToken);
      if (!result || typeof result.ltp !== "number" || !Number.isFinite(result.ltp)) {
        throw new SmartApiError(502, "No quote returned for this instrument");
      }
      return {
        source: "angel-one",
        exchange: "NSE",
        symbolToken,
        symbol: result.tradingSymbol ?? null,
        lastPrice: result.ltp,
        open: result.open ?? null,
        high: result.high ?? null,
        low: result.low ?? null,
        previousClose: result.close ?? null,
        exchangeFeedTime: result.exchFeedTime ?? null,
        exchangeTradeTime: result.exchTradeTime ?? null,
        receivedAt: new Date().toISOString(),
      };
    },

    async candles({ token, from, to, interval }) {
      const symbolToken = tokenOf(token);
      const validDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value);
      const allowed = ["ONE_MINUTE", "FIVE_MINUTE", "FIFTEEN_MINUTE", "THIRTY_MINUTE", "ONE_HOUR", "ONE_DAY"];
      if (!validDate(from) || !validDate(to) || from > to || !allowed.includes(interval)) {
        throw new SmartApiError(400, "Invalid candle range or interval (use IST)");
      }
      const data = await request("historical/v1/getCandleData", { exchange: "NSE", symboltoken: symbolToken, interval, fromdate: from, todate: to });
      if (!Array.isArray(data)) throw new SmartApiError(502, "SmartAPI returned an invalid candle response");
      return { source: "angel-one", exchange: "NSE", symbolToken, candles: data };
    },
  };
}

module.exports = { createSmartApiMarketData, SmartApiError };
