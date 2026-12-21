// Main API router. ../index.js mounts it under the "/api/v1" prefix.
//
// [recovered] The original file was lost. It was rebuilt from three kinds of evidence:
//   1. the module routers in api/*/index.js (their own paths already start with the
//      module segment, e.g. "/funds/history", so they are all mounted at "/");
//   2. the calls the web app makes (axios baseURL = REACT_APP_REQUEST_BASE_URL = <host>/api/v1);
//   3. the exported (req, res) handlers that still exist under api/**.
// No handler logic is written here. A frontend path with no matching (req, res) handler is
// registered to a gap-mode responder that answers 501 with the label "<METHOD> <path>".
// Where a service function exists that probably backed the route, ROUTES.md names it as the
// candidate to wire once the lost adapter code is rebuilt.
//
// Handlers that exist but are not exported yet (ClientInfo, Common, some Orders/SmallCase
// files) are looked up by name: as soon as their file exports them, the route goes live.
// Until then the route answers 501.

const router = require("express").Router();
const brand = require("../config/brand");
const { sendNotRecovered } = require("../exports/NotRecovered");

// ---------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------

// Every route registered below (method, paths, handler label, auth) for ROUTES.md / debugging.
const routeTable = [];

// Loads a module. A module that throws while loading only disables its own routes (they
// answer 501); the error is logged so it is not hidden.
function load(relPath) {
  try {
    return require(relPath);
  } catch (err) {
    console.error(`[router] could not load ${relPath}: ${(err && err.stack) || err}`);
    return null;
  }
}

// Auth middleware must never silently disappear: if one fails to load, routes that need it
// fail closed (501) instead of becoming public.
function loadAuth(relPath, name) {
  const mw = load(relPath);
  if (typeof mw === "function") return mw;
  const failClosed = (req, res) => sendNotRecovered(res, `${name} (auth middleware failed to load)`);
  Object.defineProperty(failClosed, "name", { value: name });
  return failClosed;
}

// Returns the function `name` exported by `mod` (or `mod` itself when it is that function,
// or when name is null and mod is a function). Returns null when it is not exported.
function pick(mod, name) {
  if (!mod) return null;
  if (name === null) return typeof mod === "function" ? mod : null;
  if (typeof mod[name] === "function") return mod[name];
  if (typeof mod === "function" && mod.name === name) return mod;
  return null;
}

// Registers a route. `handler` null => gap-mode responder labelled "<METHOD> <path>".
function add(method, paths, auth, handler, label) {
  const list = Array.isArray(paths) ? paths : [paths];
  const tag = `${method.toUpperCase()} ${list[0]}`;
  const fn = handler || ((req, res) => sendNotRecovered(res, tag));
  router[method](list.length === 1 ? list[0] : list, ...auth, fn);
  routeTable.push({
    method: method.toUpperCase(),
    paths: list,
    handler: handler ? label : null,
    auth: auth.map((m) => m.name).join(" + ") || "none",
  });
}

// Route wired to an existing handler (falls back to 501 if it is not exported).
function live(method, paths, auth, mod, name, label) {
  add(method, paths, auth, pick(mod, name), label || name);
}

// Route the frontend calls but whose handler was lost.
function stub(method, paths, auth = []) {
  add(method, paths, auth, null, null);
}

// Mounts a module router. If the module failed to load (e.g. a missing .env value makes a
// client constructor throw), the path prefixes it owns answer 501 instead of a bare 404.
function mount(prefix, mod, name, label, owned = []) {
  const r = pick(mod, name);
  if (r) {
    router.use(prefix, r);
    return;
  }
  console.error(`[router] module router ${label} is not available; its routes answer 501`);
  if (owned.length) {
    router.use(owned, (req, res) => sendNotRecovered(res, `${label} (module failed to load; see server log)`));
  }
}

// ---------------------------------------------------------------------------------------
// Auth middleware
// ---------------------------------------------------------------------------------------
const UserAuth = loadAuth("../api/Auth/UserAuth", "UserAuth");
const AdminAuth = loadAuth("../api/Auth/AdminAuth", "AdminAuth");
const BackofficeAuth = loadAuth("../api/Auth/BackofficeAuth", "BackofficeAuth");
const EmailAuth = loadAuth("../api/Auth/EmailAuth", "EmailAuth");
// AppAuth (api/Auth/AppAuth.js, mobile-app PAN token) exists but no surviving caller uses it.

const SmartApiPrivate = require("../api/SmartApiPrivate");
const privateSmartApiAuth = [SmartApiPrivate.featureGate, UserAuth, SmartApiPrivate.owner];
// Private Angel One integration (owner only, loopback only, off unless enabled; see SMARTAPI_PRIVATE.md)
live("get", "/private-smartapi", privateSmartApiAuth, SmartApiPrivate, "capabilities");
live("post", "/private-smartapi/session/login", privateSmartApiAuth, SmartApiPrivate, "login");
live("post", "/private-smartapi/session/logout", privateSmartApiAuth, SmartApiPrivate, "logout");
live("get", "/private-smartapi/account", privateSmartApiAuth, SmartApiPrivate, "accountCheck");
live("get", "/private-smartapi/market/search", privateSmartApiAuth, SmartApiPrivate, "search");
live("get", "/private-smartapi/market/quotes", privateSmartApiAuth, SmartApiPrivate, "quotes");
live("get", "/private-smartapi/market/candles", privateSmartApiAuth, SmartApiPrivate, "candles");
live("get", "/private-smartapi/market/stream", privateSmartApiAuth, SmartApiPrivate, "stream");
live("get", "/private-smartapi/orders", privateSmartApiAuth, SmartApiPrivate, "orders");
live("post", "/private-smartapi/orders/refresh", privateSmartApiAuth, SmartApiPrivate, "refreshOrders");
live("post", "/private-smartapi/orders/preview", privateSmartApiAuth, SmartApiPrivate, "preview");
live("get", "/private-smartapi/orders/:id", privateSmartApiAuth, SmartApiPrivate, "order");
live("post", "/private-smartapi/orders/:id/confirm", privateSmartApiAuth, SmartApiPrivate, "confirm");
live("post", "/private-smartapi/orders/:id/reconcile", privateSmartApiAuth, SmartApiPrivate, "reconcile");
live("post", "/private-smartapi/orders/:id/acknowledge", privateSmartApiAuth, SmartApiPrivate, "acknowledge");
live("post", "/private-smartapi/live/disable", privateSmartApiAuth, SmartApiPrivate, "disableLive");

// ---------------------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------------------
router.get("/health", (req, res) => {
  res.json({ ok: true, name: brand.BRAND_NAME });
});
routeTable.push({ method: "GET", paths: ["/health"], handler: "health (inline)", auth: "none" });

// ---------------------------------------------------------------------------------------
// Module routers (each carries its own full paths, so all mount at "/").
// They are mounted before the explicit routes below, so if a module's own route table is
// rebuilt later (ClientInfo, Common), its routes take precedence.
// ---------------------------------------------------------------------------------------
mount("/", load("../api/AdminManagement/index"), "AdminManagement", "AdminManagement", ["/admin"]);
mount("/", load("../api/ClientManagement/index"), "ClientManagement", "ClientManagement", ["/client"]);
mount("/", load("../api/CronManagement/index"), "CronManagement", "CronManagement", ["/crons"]);
mount("/", load("../api/FundsManagement/index"), "FundsManagement", "FundsManagement", ["/funds"]);
mount("/", load("../api/Pay/index"), "Pay", "Pay", ["/pay"]);
mount("/", load("../api/Purchase/index"), "Purchase", "Purchase", ["/purchase"]);
mount("/", load("../api/Rebalance/index"), "Rebalance", "Rebalance", ["/smallcase"]);
mount("/", load("../api/Research/index"), "Research", "Research", ["/research_news", "/research_trending", "/increment_download"]);
mount("/", load("../api/RolesManagement/index"), "RolesManagement", "RolesManagement", ["/roles"]);
mount("/", load("../api/SchemePortfolio/index"), "SchemePortfolio", "SchemePortfolio", ["/scheme"]);
mount("/", load("../api/Stock/index"), "Stock", "Stock", ["/stock"]);
mount("/", load("../api/StockChartData/index"), "StockChartData", "StockChartData", ["/stockdata"]);
mount("/", load("../api/StocksToWatch/index"), "StocksToWatch", "StocksToWatch", ["/stockstowatch"]);
mount("/", load("../api/TaskManagement/index"), "TaskManagement", "TaskManagement", ["/task"]);
mount("/", load("../api/TradesManagement/index"), "TradesManagement", "TradesManagement", ["/trades"]);
mount("/", load("../api/UCCRegistration/index"), "UCCRegistration", "UCCRegistration", ["/ucc"]);
mount("/", load("../api/WatchList/index"), "WatchList", "WatchList", ["/fetch_watchlist", "/push_watchlist", "/get_quantity"]);
// ClientInfo and Common still export (empty) routers: their route tables were lost; the
// explicit routes further down cover the paths the web app calls.
mount("/", load("../api/ClientInfo/index"), "ClientInfo", "ClientInfo");
mount("/", load("../api/Common/index"), "Common", "Common");
// Support ticket conversations: its paths start at "/conversation/:ticketId"; the web app
// calls /support-tickets/conversation/:ticketId.
mount("/support-tickets", load("../api/SupportTickets/routes/conversationRoutes"), null, "SupportTickets/conversationRoutes", ["/"]);

// ---------------------------------------------------------------------------------------
// AccessManagement: login, OTP, signup, password reset (public unless noted).
// The (req, res) handlers were lost; they were rebuilt in api/AccessManagement/routes.js over
// the surviving services (see api/AccessManagement/ROUTE_MAP.md). Lost services answer 501.
// ---------------------------------------------------------------------------------------
const Access = load("../api/AccessManagement/routes");
live("post", "/access/login", [], Access, "login");
live("post", "/access/validatecotp", [], Access, "validateCustomerOTP");
live("post", "/access/sendotp", [], Access, "sendOTP");
live("post", "/access/validateotp", [], Access, "validateOTP");
live("post", "/access/sendotp/token", [], Access, "sendTokenOTP");
live("post", "/access/validateotp/token", [], Access, "validateTokenOTP");
live("get", "/access/accounts", [EmailAuth], Access, "accounts");
live("get", "/access/credentials", [EmailAuth], Access, "credentials");
live("get", "/access/checkadmin", [AdminAuth], Access, "checkAdmin");
live("post", "/access/logout", [UserAuth], Access, "logout");
live("post", "/access/reset/validate", [], Access, "resetValidate");
live("post", "/access/reset/otp", [], Access, "resetOTP");
live("post", "/access/reset/password", [], Access, "resetPassword");
live("post", "/access/signup/validateotp", [], Access, "signupValidateOTP");
live("post", "/access/signup/validatepan", [], Access, "signupValidatePAN");
live("get", "/access/signup/getpan", [], Access, "signupGetPAN");
live("post", "/access/signup/account", [], Access, "signupAccount");
live("get", "/checktoken", [UserAuth], Access, "checkToken");
live("get", "/getuserinfo", [UserAuth], Access, "getUserInfo");

// Dashboard (rebuilt): summary for the logged-in account from ArthVault's own tables.
const Dashboard = load("../api/Dashboard/index");
live("get", "/dashboard", [UserAuth], Dashboard, "summary");

// Account pages (rebuilt): portfolio, orders, funds, mutual funds from ArthVault's own tables.
const AccountPages = load("../api/Account/index");
live("get", "/account/portfolio", [UserAuth], AccountPages, "portfolio");
live("get", "/account/orders", [UserAuth], AccountPages, "orders");
live("get", "/account/funds", [UserAuth], AccountPages, "funds");
live("post", "/account/funds/request", [UserAuth], AccountPages, "requestFunds");
live("get", "/account/mf", [UserAuth], AccountPages, "mutualFunds");
live("get", "/account/reports/gains", [UserAuth], AccountPages, "gains");
live("get", "/account/family", [UserAuth], AccountPages, "familyList");
live("post", "/account/family", [UserAuth], AccountPages, "familyCreate");
live("get", "/account/family/:id", [UserAuth], AccountPages, "familyDetails");
live("patch", "/account/family/:id", [UserAuth], AccountPages, "familyUpdate");
live("delete", "/account/family/:id", [UserAuth], AccountPages, "familyRemove");
live("post", "/account/family/:id/invite", [UserAuth], AccountPages, "familyInvite");
live("post", "/account/family/:id/verify", [UserAuth], AccountPages, "familyVerify");
live("delete", "/account/family/:id/members/:account", [UserAuth], AccountPages, "familyRemoveMember");
live("post", "/account/family/:id/leave", [UserAuth], AccountPages, "familyLeave");
live("get", "/account/support", [UserAuth], AccountPages, "supportList");
live("post", "/account/support", [UserAuth], AccountPages, "supportCreate");
live("get", "/account/support/:id", [UserAuth], AccountPages, "supportGet");
live("post", "/account/support/:id/reply", [UserAuth], AccountPages, "supportReply");
live("post", "/account/support/:id/close", [UserAuth], AccountPages, "supportClose");
live("get", "/account/support/:id/files/:fileId", [UserAuth], AccountPages, "supportAttachment");
live("get", "/account/mf-watchlist", [UserAuth], AccountPages, "mfWatchlist");
live("get", "/account/mf-watchlist/search", [UserAuth], AccountPages, "mfWatchlistSearch");
live("post", "/account/mf-watchlist", [UserAuth], AccountPages, "mfWatchlistAdd");
live("delete", "/account/mf-watchlist/:code", [UserAuth], AccountPages, "mfWatchlistRemove");

// ---------------------------------------------------------------------------------------
// Backoffice (dealer desk). Login endpoints are public; the rest use BackofficeAuth.
// ---------------------------------------------------------------------------------------
const BackofficeLogin = load("../api/Backoffice/controller/BackofficeLogin");
const BackofficeOrderFiles = load("../api/Backoffice/controller/GetOrderFiles");

live("post", "/backoffice/sendotpemail", [], BackofficeLogin, "SendOTPEmail");
live("post", "/backoffice/validateotp", [], BackofficeLogin, "ValidateOTPEmail");
// checkLogin exists but reads req.params.mobile/backtoken; the web app sends only the
// back_token cookie, so it does not fit this path.
stub("get", "/backoffice/auth", [BackofficeAuth]);
stub("get", "/backoffice/dealer/customers", [BackofficeAuth]);
// Money path: PlaceSingleOrder and PlaceBulkOrder both read { account_code, stocks };
// which one backed this route is unknown, so it is not guessed.
stub("post", "/backoffice/dealer/placeorder", [BackofficeAuth]);
stub("get", "/backoffice/dealer/trades", [BackofficeAuth]);
live("get", "/backoffice/dealer/files", [BackofficeAuth], BackofficeOrderFiles, null, "Backoffice/GetOrderFiles");

// ---------------------------------------------------------------------------------------
// Bonds
// ---------------------------------------------------------------------------------------
stub("get", "/bonds/search/:search");

// ---------------------------------------------------------------------------------------
// Broking (only service functions survive in api/Broking/controller)
// ---------------------------------------------------------------------------------------
stub("get", "/broking/orderbook", [UserAuth]);
stub("get", "/broking/portfolio", [UserAuth]);
stub("get", "/broking/position", [UserAuth]);

// ---------------------------------------------------------------------------------------
// ClientInfo: the handlers survive in api/ClientInfo/index.js but are not exported and the
// route table was lost. Wired by name; each answers 501 until the file exports it.
// Auth follows each handler: req.account_code/super_user_code => UserAuth; handlers that
// read account_code from the query string had no auth (getCashPosition falls back to
// UserAuth itself when no account_code is given).
// ---------------------------------------------------------------------------------------
const ClientInfo = load("../api/ClientInfo/index");

live("get", "/clientinfo/customer", [UserAuth], ClientInfo, "getCustomer");
live("get", "/clientinfo/superuser", [UserAuth], ClientInfo, "getSuperUser");
live("get", "/clientinfo/accountdetails", [], ClientInfo, "getAccount");
live("get", "/clientinfo/activation", [UserAuth], ClientInfo, "getActivation");
live("post", "/clientinfo/activation", [UserAuth], ClientInfo, "generateActivation");
live("get", "/clientinfo/brokers", [], ClientInfo, "getClientBrokers");
live("get", "/clientinfo/cashposition", [], ClientInfo, "getCashPosition");
live("get", "/clientinfo/fyears", [], ClientInfo, "getFYearsHandler");
live("get", "/clientinfo/indices", [UserAuth], ClientInfo, "getIndices");
live("get", "/clientinfo/notifications", [UserAuth], ClientInfo, "getNotifications");
live("get", "/clientinfo/stockqunatity", [], ClientInfo, "getQuantity"); // (sic) path spelling used by the web app
live("get", "/clientinfo/swiftaccount", [UserAuth], ClientInfo, "getSwift");

// ---------------------------------------------------------------------------------------
// Common (stock / index lookups): handlers survive in api/Common/index.js but are not
// exported. Path params are named after what each handler reads.
// ---------------------------------------------------------------------------------------
const Common = load("../api/Common/index");

live("get", "/LatestPriceIndex/:symbol", [], Common, "LatestPriceIndex");
live("get", "/GetStockConfig/:code", [], Common, "GetStockConfigHandler");
live("get", "/GetScripInfo/:exchange/:token", [], Common, "GetScripInfoHandler");
live("get", "/StockDetails/:symbol", [], Common, "GetStockDetailsHandler");
live("get", "/Indices", [], Common, "GetAllIndices");
live("post", "/SaveUserIndices", [UserAuth], Common, "SaveUserIndices");

// ---------------------------------------------------------------------------------------
// Stock detail pages / news
// ---------------------------------------------------------------------------------------
const BusinessNews = load("../api/BusinessNews/index");

live("get", "/detailed_view/technical/:exchange/:code", [], BusinessNews, "Technicals");
stub("get", "/feeds");
stub("get", "/googlefeeds");

// ---------------------------------------------------------------------------------------
// Family portfolios (only service functions survive in api/FamilyPortfolio/controller)
// ---------------------------------------------------------------------------------------
stub("get", "/family", [UserAuth]);
stub("post", "/family", [UserAuth]);
stub("delete", "/family", [UserAuth]);
stub("post", "/family/addcustomer", [UserAuth]);
stub("post", "/family/deletecustomer", [UserAuth]);
stub("post", "/family/renameportfolio", [UserAuth]);
stub("get", "/family/portfolio", [UserAuth]);
stub("get", "/family/sector", [UserAuth]);

// ---------------------------------------------------------------------------------------
// KYC (service functions take the token as an argument; no auth middleware evident)
// ---------------------------------------------------------------------------------------
stub("get", "/kyc/customer");
stub("post", "/kyc/save");

// ---------------------------------------------------------------------------------------
// Mutual funds (only SearchMFController exists as a handler; it is itself a gap stub)
// ---------------------------------------------------------------------------------------
const MFManagement = load("../api/MFManagement/controller/MFManagement");

live("get", "/mf/search/:query", [UserAuth], MFManagement, "SearchMFController");
stub("post", "/mf/add", [UserAuth]);
stub("get", "/mf/benchmark/get", [UserAuth]);
stub("get", "/mf/benchmark/get/:benchmark", [UserAuth]);
stub("get", "/mf/fetchorderbyinternalreferenceno", [UserAuth]);
stub("get", "/mf/filter/category", [UserAuth]);
stub("get", "/mf/filter/category/data", [UserAuth]);
stub("get", "/mf/latestnav/:isin", [UserAuth]);
stub("get", "/mf/navdata/get/:isin", [UserAuth]);
stub("get", "/mf/orderbook", [UserAuth]);
stub("get", "/mf/portdata", [UserAuth]);
stub("get", "/mf/portfolio", [UserAuth]);

// ---------------------------------------------------------------------------------------
// NSE (mutual fund account / mandates). Called from logged-in screens.
// ---------------------------------------------------------------------------------------
const NSEAccount = load("../api/NSEAccount/controller/NSEAccount");

live("get", "/nse/get-client-account", [UserAuth], NSEAccount, "getClientMasterReportController");
live("get", "/nse/get-mandate-data", [UserAuth], NSEAccount, "getMandateDataController");
live("post", "/nse/mandate-registration", [UserAuth], NSEAccount, "MandateRegistrationController");
// The web app calls "/nse//resend-mandate-auth" (double slash); both spellings are accepted.
live("post", ["/nse/resend-mandate-auth", "/nse//resend-mandate-auth"], [UserAuth], NSEAccount, "ResendMandateAuthLinkController");
live("post", "/nse/post-utr", [UserAuth], NSEAccount, "PostUtrNumberController");

// ---------------------------------------------------------------------------------------
// Orders (customer / super-user order book)
// ---------------------------------------------------------------------------------------
const GetOrderHistory = load("../api/Orders/controller/GetOrderHistory");
const GetTrades = load("../api/Orders/controller/GetTrades");
const GetTransactions = load("../api/Orders/controller/GetTransactions");
const OrderEntry = load("../api/Orders/controller/OrderEntry");
const ModifyOrder = load("../api/Orders/controller/ModifyOrder");
const CancelOrder = load("../api/Orders/controller/CancelOrder");
const OrdersOrderFiles = load("../api/Orders/controller/GetOrderFiles");

live("get", "/order/userhistory", [UserAuth], GetOrderHistory, null, "Orders/GetOrderHistory");
live("get", "/order/usertrade", [UserAuth], GetTrades, null, "Orders/GetTrades");
live("get", "/order/usertransaction", [UserAuth], GetTransactions, null, "Orders/GetTransactions");
// GetTrade (Orders/controller/GetTrade.js) reads account_code and user_role_type from the
// query string, but the web app (hooks/useTradeInfo.js) sends only token + order_id, so the
// adapter that fed it was lost. Not wired; GetTrade is the candidate.
stub("get", "/order/trade", [UserAuth]);
live("post", "/order/entry", [UserAuth], OrderEntry, null, "Orders/OrderEntry");
live("post", "/order/modify", [UserAuth], ModifyOrder, null, "Orders/ModifyOrder");
live("post", "/order/cancel", [UserAuth], CancelOrder, null, "Orders/CancelOrder");
live("get", "/order/files", [UserAuth], OrdersOrderFiles, null, "Orders/GetOrderFiles");
stub("delete", "/order/file", [UserAuth]);
stub("get", "/order/holdings/managed", [UserAuth]);
stub("get", "/order/routed");

// ---------------------------------------------------------------------------------------
// Portfolios (only service functions fit these paths)
// ---------------------------------------------------------------------------------------
stub("post", "/portfolio");
stub("get", "/portfolio/customers", [UserAuth]);
stub("get", "/portfolio/all_customers", [UserAuth]);
stub("post", "/sector");

// ---------------------------------------------------------------------------------------
// Reports (only service functions survive in api/ReportsManagement/controller)
// ---------------------------------------------------------------------------------------
stub("get", "/reports/history", [UserAuth]);
stub("get", "/reports/schedule", [UserAuth]);
stub("delete", "/reports/schedule", [UserAuth]);

// ---------------------------------------------------------------------------------------
// Smallcase strategies (handlers survive but their files lost module.exports)
// ---------------------------------------------------------------------------------------
const FetchSmallCase = load("../api/SmallCase/controller/FetchSmallCase");
const CheckStrategy = load("../api/SmallCase/controller/CheckStrategy");

live("get", "/fetch_smallcase", [UserAuth], FetchSmallCase, "FetchSmallCaseDetails");
live("post", "/fetch_backtest_result", [], FetchSmallCase, "FetchBackTestResult");
live("post", "/check_strategy", [UserAuth], CheckStrategy, "sendValue", "CheckStrategy.sendValue");
stub("post", "/delete_smallcase", [UserAuth]);

// ---------------------------------------------------------------------------------------
// Support tickets (customer side)
// ---------------------------------------------------------------------------------------
const GetTickets = load("../api/SupportTickets/controller/GetTickets");
const CreateTicket = load("../api/SupportTickets/controller/CreateTicket");

live("get", "/support/subjects", [], GetTickets, "GetTicketSubjects");
live("get", "/support/tickets", [UserAuth], GetTickets, "GetTickets");
// The web app posts multipart/form-data with the token inside the form body, which no auth
// middleware reads, and the multer setup for this route was lost. CreateTicket is a gap stub.
live("post", "/support/ticket", [], CreateTicket, "CreateTicket");

router.routeTable = routeTable;

module.exports = router;

/*
 * Exported (req, res) handlers that no surviving frontend call reaches (not mounted):
 *
 *   api/AdminManagement/controller/TicketsManagement.js:
 *     GetAllTickets*, UpdateTicketStatus, DeleteTicket, GetTicketStats, SendAdminMessage*,
 *     GetTicketConversation*
 *   api/Backoffice/controller/BackofficeLogin.js: sendOTPMobile, resendOTP, checkLogin
 *   api/Backoffice/controller/AvailableStock.js (default)*, CashPos.js (default),
 *     CheckOrderStatus.js (default), DownloadTrades.js (default)*, OnboardClient.js (default),
 *     OrderImportValidate.js (default), Fetch.js: FetchAccountCode, FetchAuthToken,
 *     FetchPortfolioName
 *   api/BusinessNews/index.js: Overview*, SnapShot, SnapShotCode
 *   api/IndexChartData/index.js: getIndexData, getIndexMinuteData
 *   api/NSEAccount/controller/NSEAccount.js: getProvsOrdersController,
 *     getOrdersStatusController, getOrderLifecycleReportController,
 *     getPurchasePaymentController, getPurchaseOrderEntryController,
 *     getSipOrderEntryController, OrderCancelController, ResendUpiController,
 *     ResendPaymentLinkController, OrderEntryRedemptionController, getNSEFundsController,
 *     XSIPCancelController, PostPaymentCallback (payment-gateway callback),
 *     getSipPurchasePaymentController, ResendSipCancellationAuthLinkController
 *   api/Orders/controller: GetOrders, GetOrdersConfirmation, GetOrdersRoute, OrderHistory,
 *     OrderStatus, PlaceBlanketOrder, PlaceBulkOrder, PlaceSingleOrder, RemoveTrade,
 *     GetTrade (name matches GET /order/trade but its inputs do not; see above)
 *   api/Portfolios/controller: Compare.js (default), FetchCurrentPrice.js (default)
 *   api/SmallCase/controller/Activated.js: FetchActivated, ActivateSmallCase
 *   api/SmallCase/controller/SmallCaseExecution.js: SmallCaseExecutionHistory
 *   api/SmallCase/controller/SmallCaseSIP.js: SmallCaseSIP
 *   (* = the handler itself is a gap-mode stub)
 *
 * (req, res) handlers that survive but are NOT exported and have no frontend caller:
 *   api/ClientInfo/index.js: getPortfolio, getClient, getInvestments*, getClientToken,
 *     getClientHoldings, getClientFunds, getClientOrders, getClientTrades,
 *     getClientPositions, getClientOrderHistory, getStats
 *   api/Common/index.js: GetStockFromISIN, GetStockFromSymbol, GetStockFromAPIHandler,
 *     GetStockCloseHandler, GetStockFromTradingSymbolHandler, GetUserRolesHandler
 *   api/Orders/controller/ExecuteOrder.js: ExecuteBuyOrder, ExecuteSellOrder,
 *     ExecuteBulkBuyOrder, ExecuteBulkSellOrder
 *   api/Backoffice/controller/ExecuteOrder.js: ExecuteOrder*
 *   api/SmallCase/controller/StrategyPortfolio.js: changePortfolioName, sendStrategy,
 *     sendPortfolio
 *   api/SmallCase/controller/SmallCasePortfolios.js: FetchPortfolio, updateValue
 *   api/SmallCase/controller/ValidateImport.js: ValidateImport
 */
