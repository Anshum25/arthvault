# ClientInfo / Common handler exports (Track B)

The handlers below were defined but not exported. They are now exported by name, so the
`live(...)` lines in router/index.js pick them up the next time the API starts (the
running server still has the old modules loaded). The existing router exports
(`exports.ClientInfo`, `exports.Common`) are unchanged. No other file required these
modules except router/index.js.

Status:
- **live**: the handler runs and always sends a JSON response.
- **live (gap inside)**: the handler runs, but a helper it needs is a gap-mode stub, so some or all requests get a 501.
- **gap**: the handler's core was lost. It always answers 501.

## api/ClientInfo/index.js

| Export | Route | Auth | Status | Notes |
|---|---|---|---|---|
| getCustomer | GET /clientinfo/customer | UserAuth (route) | live | |
| getSuperUser | GET /clientinfo/superuser | UserAuth (route) | live | Broker staff only (`user_role_type === "BROKER"`). Anyone else gets `{error:true}`. Without this check, a customer would see every customer under their broker. |
| getAccount | GET /clientinfo/accountdetails | checked in handler | live | Returns PAN, mobile and e-mail. Requires login plus an ownership check (see below). |
| getActivation | GET /clientinfo/activation | UserAuth (route) | live | `vertical` must match `^[a-z_]{1,32}$`. |
| generateActivation | POST /clientinfo/activation | UserAuth (route) | live | Same `vertical` check. On success it sends an activation e-mail through SendEmail. Not exercised in tests. A helper path that never settles answers 504 after 20 s. |
| getClientBrokers | GET /clientinfo/brokers | none | gap | GetBrokers was lost: answers 501 (`feature: "GetBrokers"`), or `{error:true}` with no account_code. Add the ownership check when it is rebuilt. |
| getCashPosition | GET /clientinfo/cashposition | checked in handler | live | Requires login plus an ownership check. For BRC accounts with broker CHOICE, the helper calls the broker API. |
| getFYearsHandler | GET /clientinfo/fyears | none | live | Returns only the list of financial years. `client_type=family` depends on GetFamilyPortfolioCustomers. |
| getIndices | GET /clientinfo/indices | UserAuth (route) | live | DEFAULT_INDEX_STOCKS is empty (data lost), so a user with no saved rows gets `data: []`. |
| getNotifications | GET /clientinfo/notifications | UserAuth (route) | live | The helper matches e-mails with a REGEXP built from PANs, and an empty PAN matches every row. The handler first checks that every PAN going into the pattern (the customer's own, or all of a broker's customers) is alphanumeric; otherwise it answers `{error:true}`. A broker with even one PAN-less active customer therefore gets `{error:true}` until the data is fixed. |
| getQuantity | GET /clientinfo/stockqunatity | checked in handler | live | Requires login plus an ownership check, and `isin`. The missing else branch was added, so the request no longer hangs. |
| getSwift | GET /clientinfo/swiftaccount | UserAuth (route) | live | |

**Ownership check (`ResolveAuthorizedAccount`).** It applies to accountdetails,
cashposition and stockqunatity. These routes are mounted without auth and take
`?account_code=`. Before this change, anyone who knew an account code got that account's
PAN, contact details, cash and holdings. Now the caller must have a valid token (the
`token` cookie or `?token=`), and the requested `account_code` must be one of:
- the caller's own account (an omitted account_code means the caller's own account);
- for broker staff only, an account whose `super_user_code` is the caller's super user.

If the check fails, the response is `{error:true, message:"Unauthorized"}` with HTTP 200,
the same style UserAuth uses. The web app already sends credentials
(`axios.defaults.withCredentials = true`). The insecure helper `GetAccountCodeFromRequest`
was removed.

**Timeout.** Handlers that await a helper go through `sendResult`. It sends the helper's
JSON, or a 504 JSON error if the helper has not settled after 20 s. Several helpers have
paths that never resolve because lines were lost.

## api/Common/index.js

| Export | Route | Auth | Status | Notes |
|---|---|---|---|---|
| LatestPriceIndex | GET /LatestPriceIndex/:symbol | none | live | Reads the last 5 closes from IndexData_NSE_BSE. |
| GetStockConfigHandler | GET /GetStockConfig/:code | none | live (gap inside) | `code` must match `^[A-Za-z0-9&._ -]{1,64}$`. INDEX_STOCKS is empty and STOCKS_EXECUTION_URL is unset in .env, so the answer is `{error:true}`. getExchangeCode/getExchangeName are stubs; the helper's own `.catch` swallows that throw, so a stock found through the stock service also answers `{error:true}` (not 501). Only an INDEX_STOCKS hit returns data. |
| GetScripInfoHandler | GET /GetScripInfo/:exchange/:token | none | live | exchange and token are restricted to plain tokens, because both go unencoded into the stock service URL. Needs STOCKS_EXECUTION_URL. |
| GetStockDetailsHandler | GET /StockDetails/:symbol | none | live (gap inside) | Same symbol check. Depends on GetStockConfig (see above: `{error:true}` for most input) and getExchangeName (a stub): a config that does resolve (INDEX_STOCKS hit) answers 501. |
| GetAllIndices | GET /Indices | none | live | Returns INDEX_STOCKS, which is empty (data lost). |
| SaveUserIndices | POST /SaveUserIndices | UserAuth (route) | live | `indexlist` must be an array of at most 100 items, each `{index: string (1-64 chars), order: integer}`; items are checked before the old list is deleted. Reports `failure` if an insert fails (it reported `success` before). DB error text is no longer returned. |

## api/SmallCase/controller/FetchSmallCase.js

| Export | Route | Auth | Status | Notes |
|---|---|---|---|---|
| FetchBackTestResult | POST /fetch_backtest_result | none | gap | The backtest rows load, but FetchSmallCaseStocks was lost, so the route answers 501 (`feature: "FetchSmallCaseStocks"`). This file had no module.exports; only FetchBackTestResult is exported. FetchSmallCaseDetails (GET /fetch_smallcase) is still not exported (out of scope). The unused GetStrategyCharts now escapes its ISIN list with sqlEsc. |

## SQL

All queries reached by these handlers use sqlEsc, including the helpers. No new SQL was
added.
