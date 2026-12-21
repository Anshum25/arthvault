# Private Angel One SmartAPI integration

A **private, single-owner developer setup**: real NSE equity market data from your own Angel One
account, plus manually confirmed real orders in that account. It is not a product, not for other
users, and not for public deployment. It is off by default, read-only until you opt in, and ignored
when `NODE_ENV=production`.

Screen: `/private-smartapi` in ArthVault Web (sign in with your normal ArthVault account first).
API: `/api/v1/private-smartapi/*`.

## How it is built

```
broker/
  market/MarketDataProvider.js   vendor-neutral quote/candle/feed contract + freshness rules
  market/MarketDataHub.js        Server-Sent Events fan-out to browser tabs (ref-counted symbols)
  market/marketStatus.js         NSE timetable (IST) + optional holiday list
  orders/OrderExecutionProvider.js  execution contract + broker-status mapping
  orders/OrderService.js         review -> confirm -> reconcile state machine
  orders/orderStore.js           MySQL store (+ in-memory store used only by tests)
  angel/AngelHttp.js             SmartAPI REST transport (headers, timeouts, error classes)
  angel/AngelSession.js          login (PIN + TOTP code), in-memory tokens, owner binding
  angel/AngelInstruments.js      official instrument master -> NSE EQ symbol/token/tick size
  angel/AngelStream.js           SmartStream WebSocket 2.0 client (heartbeat, backoff, resubscribe)
  angel/AngelMarketDataProvider.js   MarketDataProvider for Angel One
  angel/AngelOrderExecutionProvider.js  OrderExecutionProvider for Angel One
api/SmartApiPrivate.js           route handlers + gates; routes registered in router/index.js
database/migrations/2026-12-19-broker-orders.sql
```

The browser only ever sees the neutral shapes (`NSE:RELIANCE`, `lastPrice`, `freshness`, ...).
To use a licensed NSE or vendor feed later, write another `MarketDataProvider` and swap it in
`broker/index.js`; orders are a separate provider and are unaffected.

Endpoints and packet formats follow Angel One's official SDKs (`smartapi-python`,
`smartapi-javascript`), because the documentation site at smartapi.angelone.in is rendered by
JavaScript and could not be read by the tooling used to build this. Before relying on it, check
any field marked "not verified" below against the docs in a browser.

### Market data
- Instruments: the official scrip master
  (`https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json`,
  public), filtered to NSE `-EQ` rows. Cached once per IST day in `.cache/`.
- Live: SmartStream WebSocket 2.0, QUOTE mode, NSE_CM. Text `ping` every 10 s; reconnect with
  backoff 1 s to 60 s after errors or 30 s of silence; resubscribe after reconnect. A rejected
  stream login (HTTP 401/403) stops retrying and asks for a new session.
- Snapshots: REST `market/v1/quote` FULL mode, used to seed a symbol and for the order review.
- Charts: REST `historical/v1/getCandleData`. 1D = 1-minute, 1W = 15-minute, 1M = 1-hour, longer = daily.
- Every quote carries a freshness label decided on the server: `LIVE` (stream update within
  `MARKET_DATA_STALE_AFTER_MS`, feed connected, market open), `STALE`, `DISCONNECTED`, `CLOSED`.
  REST snapshots are never labelled LIVE. Old values are shown greyed out with their age and
  "not live", never as a live price. No mock, demo or cached price is ever substituted.
- If stream prices disagree with the REST quote by more than 50% (meaning the binary format or
  units changed), the stream is disabled rather than showing wrong prices.
- Rate limits: every REST endpoint is paced, one call at a time and below Angel One's
  published per-second limits (see `broker/rateLimiter.js`). HTTP 429 is surfaced, not retried in a loop.

### Session (login)
- You type your **Angel One PIN** and the **current 6-digit TOTP code** on the private screen. The
  server calls `loginByPassword` once, keeps the JWT and feed token **in memory only**, and checks
  with `getProfile` that the session belongs to `ANGEL_SMARTAPI_CLIENT_CODE`, otherwise it logs
  out and refuses. PIN, TOTP, tokens and the TOTP seed are never stored, logged or sent back to
  the browser. Restart, logout or any session error (`AG8001/2/3`, `AB8050/1`, `AB1010`) clears
  it, and everything fails closed until you log in again.

### Orders (only when enabled)
- Scope: NSE cash equity, `DELIVERY`, `LIMIT`, `DAY`, `variety NORMAL`. No market orders, no
  intraday/MTF/leverage, no F&O, no modify/cancel from this app (use the Angel One app).
- **Review** (`POST /orders/preview`): checks caps, tick size, circuit band (when the broker
  provides it), a live owner-account check, a fresh broker quote, holdings for SELL, and the
  broker's charge estimate. It stores a `REVIEW` record valid for 60 s. Nothing is sent.
- **REAL ORDER screen**: shows the masked account, symbol, exchange, side, quantity, limit price,
  value, product, validity, estimated charges (or "not provided by the broker") and the last price.
  You must type the exact phrase, e.g. `BUY 2 RELIANCE`, for every order.
- **Confirm**: re-checks the session and owner, takes the single submission lock, writes
  `SUBMITTING` to the database **before** sending, then sends once with `ordertag` = the internal
  reference. Double taps, concurrent requests and retries of the same reference never send again,
  and two orders can never be submitted at the same time.
- **Outcome**:
  - broker order id returned => `PENDING` (accepted, open, not filled);
  - explicit broker refusal => checked against the order book, then `REJECTED`;
  - timeout or unreadable response => reconciled against the broker's order book by ordertag.
    If that settles nothing => `UNCONFIRMED`, the lock stays taken, no new orders are possible and
    nothing is retried automatically, until reconciliation finds it or you type
    `I CHECKED ANGEL ONE` after checking the Angel One app yourself.
- `PARTIALLY_FILLED`, `FILLED`, `CANCELLED`, `REJECTED` only ever come from Angel One's order
  records ("Refresh from Angel One"). `FILLED` requires status `complete` **and** the full
  quantity filled.
- Every state change is written to `broker_order_events`.

### Gates on every private route
`ANGEL_SMARTAPI_PRIVATE=true`, not production, request from loopback (unless
`ANGEL_SMARTAPI_ALLOW_REMOTE=true`), signed-in ArthVault user equal to
`ANGEL_SMARTAPI_OWNER_ACCOUNT`, and for POSTs the exact `ANGEL_SMARTAPI_ORIGIN` + JSON + intent header.

## Setup

1. **Database**: apply the migration to your dev database (idempotent):
   `mariadb --socket=$PWD/.localdb/mysql.sock -uroot <db_name> < database/migrations/2026-12-19-broker-orders.sql`
2. **SmartAPI app**: in the SmartAPI developer portal (smartapi.angelone.in, signed in with your
   Angel One client ID) create an app for yourself and note its API key. Enable TOTP for your
   account (Angel One's "Enable TOTP" flow) and add it to your authenticator app. Keep the seed
   only in your authenticator.
3. **Server env** (`arthvault-api/.env`, never the web `.env`): set `ANGEL_SMARTAPI_PRIVATE=true`,
   `ANGEL_SMARTAPI_OWNER_ACCOUNT` (your ArthVault account_code), `ANGEL_SMARTAPI_ORIGIN=http://localhost:3000`,
   `ANGEL_SMARTAPI_KEY`, `ANGEL_SMARTAPI_CLIENT_CODE`, `ANGEL_SMARTAPI_LOCAL_IP`,
   `ANGEL_SMARTAPI_PUBLIC_IP`, `ANGEL_SMARTAPI_MAC_ADDRESS`. Leave `ANGEL_SMARTAPI_ALLOW_ORDERS=false`.
   The old `ANGEL_SMARTAPI_ACCESS_TOKEN` and `ANGEL_SMARTAPI_ORDER_DIR` are no longer used; remove them.
4. **Run locally only**: `npm install && npm start` in `arthvault-api`; in `arthvault-web` run
   `HOST=127.0.0.1 NODE_OPTIONS=--openssl-legacy-provider npm start` (`HOST` keeps the dev server
   off your LAN). If the backend is on a remote machine, reach it only via
   `ssh -L 3000:127.0.0.1:3000 -L 10000:127.0.0.1:10000 you@server`. Do not open these ports publicly.
5. Open `http://localhost:3000/private-smartapi`, connect with PIN + TOTP, add symbols.

### Registering the server's outbound static IP (needed for order APIs)
Angel One requires order placement through SmartAPI to come from a **static IP registered on
your SmartAPI app**. This setup could not read the current wording of
https://smartapi.angelone.in/exchange-regulations, so open it in a browser and follow it exactly. In outline:
1. The IP that matters is the **public outbound IP of the machine running `arthvault-api`**. Find it
   from that machine: `curl -s https://api.ipify.org` (or `curl -s ifconfig.me`).
2. It must be **static**. Most home broadband IPs change. Either get a static IP from your ISP,
   or run the backend on a server/VPS with a fixed public IP (and use the SSH tunnel above).
3. In the SmartAPI developer portal, open your app (My Apps / profile) and enter that IP in the
   static IP field. Note any limit on how often it can be changed.
4. Put the same IP in `ANGEL_SMARTAPI_PUBLIC_IP` and restart. If orders fail with a 403/"IP not
   allowed" error, the registered IP and the real outbound IP do not match.

## Turning live orders on and off

- **On**: set `ANGEL_SMARTAPI_ALLOW_ORDERS=true`, `ANGEL_SMARTAPI_MAX_QTY` (e.g. `1`),
  `ANGEL_SMARTAPI_MAX_ORDER_INR` (e.g. `500`), restart the API.
- **Off immediately (no restart)**: press **Disable live orders now** on the private screen, or
  `POST /api/v1/private-smartapi/live/disable`. It stays off until the server restarts.
- **Off permanently**: set `ANGEL_SMARTAPI_ALLOW_ORDERS=false` (or `ANGEL_SMARTAPI_PRIVATE=false`)
  and restart; or just stop the API process.
- Disabling here **does not cancel orders already with the broker**. Cancel those in the Angel One app.

## Tests

`npm test` in `arthvault-api` (32 tests; stubbed broker responses defined in the test file only,
nothing reaches Angel One). The MySQL concurrency test runs only with
`TEST_MYSQL_SOCKET=... TEST_MYSQL_DB=<a database whose name contains "test">`, and it wipes that database's broker tables.

`arthvault-web/src/components/PrivateTrading/RealOrderReview.test.jsx` covers the review screen.
Note: the web app's `react-scripts test` currently fails for every test file (a Babel version
conflict that predates this work).

## Manual verification checklist (your account, your decision)

Read-only first:
1. [ ] `ANGEL_SMARTAPI_ALLOW_ORDERS=false`. The screen shows **READ-ONLY** and the ticket is disabled.
2. [ ] Signed in as a different ArthVault account, `/private-smartapi` is refused.
3. [ ] Connect with PIN + TOTP. The session shows your masked client code. "Verify account" confirms it.
4. [ ] Add `RELIANCE`. Price, exchange time, received time and source are shown, and during
   market hours the badge turns **LIVE**. Cross-check the price against the Angel One app.
5. [ ] Stop your network for 40 s: the badge leaves LIVE (NOT LIVE / STALE), then recovers after reconnecting.
6. [ ] Log out: quotes turn NOT LIVE, and the chart and ticket ask for a session.
7. [ ] Chart ranges 1D to 5Y load and say "Historical data, not live".
8. [ ] After 15:30 IST the badge shows CLOSED, never LIVE.

Live (only if you choose to):
9. [ ] Static IP registered and equal to `curl -s https://api.ipify.org` from the API machine.
10. [ ] Set caps low (qty 1, value about ₹500), enable orders, restart. The screen shows **LIVE ORDERS ENABLED**.
11. [ ] Review a BUY far below the market (it will not fill) for 1 share of a low-priced stock.
    Check every line of the REAL ORDER screen, then press Cancel. Check Order history: nothing was sent.
12. [ ] Review again. Typing a wrong phrase keeps the button disabled; waiting 60 s expires the review.
13. [ ] **Stop here.** Whether to type the phrase and press the final button is your call.
    If you do: expect `PENDING`, the order visible in the Angel One app with the same limit price,
    and "Refresh from Angel One" keeping it PENDING until it fills. Then cancel it in the Angel One app,
    refresh, and see `CANCELLED`.
14. [ ] Press **Disable live orders now**: the ticket returns to read-only.

## Not verified by the automated build
- No call to Angel One was made (no credentials are configured). Login, quotes, candles, stream,
  charges, holdings and order book have been tested only against stubbed responses written from the SDKs.
- From the SDKs, but not confirmed in the docs: stream price units (paise, divided by 100; the
  REST cross-check guards this), stream timestamp unit (ms), the `estimateCharges` request/response
  field names (if they differ, the review shows "not provided by the broker"), the REST quote
  `upperCircuit`/`lowerCircuit` fields (the circuit check is skipped when absent), and the exact list of order-status strings.
- Static IP rules and portal steps (pages were unreadable to the tooling).

## Production checklist (separate; none of this is done)
A personal SmartAPI key is **not** a market-data licence and **not** approval to serve customers.
- [ ] Licensed real-time NSE market data from NSE or an authorised vendor, **with display and
      redistribution rights** for your users; exchange agreements and fees in place.
- [ ] A broker integration approved for multi-user use (e.g. a registered partner or vendor
      arrangement with the broker), not one person's API key.
- [ ] Every customer trades only in **their own** broker account, authenticated by **their own**
      broker login/consent flow; no shared credentials, no orders on anyone's behalf.
- [ ] Regulatory review of any order-routing or algo features (exchange/SEBI rules on API and algo
      orders, order tagging, static IPs) and of investment-advice boundaries.
- [ ] Security work from `README.md` "Still to do", plus secret management, audit logging,
      HTTPS everywhere, rate limiting per user, monitoring and incident response.
- [ ] Remove or redesign this private module; do not ship it as-is.
