"use strict";
const WebSocket = require("ws");
const { readConfig } = require("./config");
const { createRateLimiter, ANGEL_LIMITS } = require("./rateLimiter");
const { createAngelHttp } = require("./angel/AngelHttp");
const { createAngelSession } = require("./angel/AngelSession");
const { createAngelInstruments } = require("./angel/AngelInstruments");
const { createAngelStream } = require("./angel/AngelStream");
const { createAngelMarketDataProvider } = require("./angel/AngelMarketDataProvider");
const { createAngelOrderExecutionProvider } = require("./angel/AngelOrderExecutionProvider");
const { createMarketDataHub } = require("./market/MarketDataHub");
const { nseMarketStatus } = require("./market/marketStatus");
const { createMysqlOrderStore } = require("./orders/orderStore");
const { createOrderService } = require("./orders/OrderService");

// Wires the Angel One adapters behind the two provider interfaces. To move to a licensed
// data vendor, replace `marketData` with another MarketDataProvider; orders are separate.
function createBroker({ pool, env = process.env, fetcher = globalThis.fetch, WebSocketImpl = WebSocket } = {}) {
  const config = () => readConfig(env);
  const limiter = createRateLimiter(ANGEL_LIMITS);
  const http = createAngelHttp({ config, limiter, fetcher });
  const session = createAngelSession({ config, http });
  const instruments = createAngelInstruments({ config, fetcher });
  const stream = createAngelStream({
    getCredentials: () => session.streamCredentials(),
    WebSocketImpl,
    maxTokens: config().maxStreamSymbols,
  });
  const marketData = createAngelMarketDataProvider({ session, instruments, stream, config });
  const hub = createMarketDataHub({ provider: marketData, config });
  const executor = createAngelOrderExecutionProvider({ session });
  const orders = createOrderService({
    config,
    store: createMysqlOrderStore(pool),
    executor,
    instruments,
    marketData,
    marketStatus: () => nseMarketStatus(new Date(), config().nseHolidays),
  });
  return { config, session, instruments, marketData, hub, executor, orders };
}

module.exports = { createBroker };
