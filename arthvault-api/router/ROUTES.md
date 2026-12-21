# API routes (mounted under `/api/v1`)

Generated from `router/index.js` as it actually loads (outgoing network blocked), plus the module
routers it mounts. The Evidence column lists the web-app files (`arthvault-web/src/components/...`
unless noted) that call each path. "(fragment)" means the call survives only inside a
`RECOVERED FRAGMENT` comment.

Status:
- **live**: the route runs a surviving handler. A handler can still answer 501 if something it
  calls deeper down is a gap stub.
- **stub**: the route answers `501 { notRecovered: true }`. Either no handler survives (gap
  responder labelled "<METHOD> <path>"), the handler is itself a gap stub, or the handler
  exists but its file does not export it yet.

Totals: 201 routes, **82 live / 119 stub** with all modules loaded.
With the current `.env` (`AWS_REGION` and `RAZORPAY_ID` empty) the AdminManagement,
UCCRegistration and Purchase routers and the CreateTicket module cannot load, so their routes
answer 501. That leaves **49 live** routes.

The "candidate" in a stub's Handler column names the surviving service function that most
likely backed the route. Wiring it needs the lost adapter code (reading req, calling the
service, shaping the response), so it was not guessed.

## Module router: api/AdminManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/admin/getsuser` | GetSuperUser | AdminAuth | AdminManagement/AdminDashboard/SuperUsers.js | live (501 until AWS_REGION is set) |
| POST | `/admin/addsuser` | AddSuperUser | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/account/users` | GetAllUserDataController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/account/user` | GetUserDataController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/account/create` | CreateAccountController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/account/onboard` | OnboardCustomerController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/account/assign-superuser` | AssignSuperuserController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/account/vertical-activation-request` | VerticalActivationController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/account/superuser` | SuperUserController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/account/broker` | BrokerController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/account/validate` | ValidateEmailController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/account/schema` | GetSchemaController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/broker/get` | GetBrokerController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/broker/get-bonds-broker` | GetBondsBroker | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/broker/bonds-broker/update` | UpdateBondsBroker | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/broker/update` | UpdateBrokerController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/customer-activation/get` | GetCustomerActivationController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/customer-activation/update` | UpdateCustomerActivationController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/stock/` | GetStockController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/stock/industry` | GetIndustryController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/stock/insert` | StockController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| DELETE | `/admin/stock/delete` | StockDeleteController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/stock/upload` | StockFileUploadController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/superuser/get` | GetSuperUserController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/superuser/brokerroles` | GetBrokerRolesController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/superuser/update` | UpdateSuperUserController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/superuser/validate` | ValidateDataController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/superuser/insert` | AddSuperUserController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/superadmin` | GetAdminDataController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/dashboard-data` | GetStatsController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/customer-id` | GetCustomerIdController | none | AdminManagement/AdminDashboard/CustomerManagement.jsx (fragment) | stub (501 until AWS_REGION is set) |
| GET | `/admin/dealer/get` | GetDealerController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| POST | `/admin/dealer` | DealerController | AdminAuth | none found | live (501 until AWS_REGION is set) |
| GET | `/admin/orders-management/mf/getinfo` | OrdersManagementMF | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/orders-management/mf/cancel` | CancelOrdersManagementMF | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| PUT | `/admin/orders-management/mf/update` | UpdateOrdersManagementMF | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/orders-management/mf/search/:query` | SearchMFController | AdminAuth | AdminManagement/OrdersManagement/MFSchemeNameSearch.jsx (fragment) | stub (501 until AWS_REGION is set) |
| GET | `/admin/orders-management/mf/search-user/:query` | SearchUserController | AdminAuth | AdminManagement/OrdersManagement/MFUserSearch.jsx (fragment) | live (501 until AWS_REGION is set) |
| GET | `/admin/orders-management/mf/funds-info` | FundsInfoController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| POST | `/admin/orders-management/mf/insert-record` | InsertRecordController | AdminAuth | none found | stub (501 until AWS_REGION is set) |
| GET | `/admin/orders-management/mf/user-portfolio-info` | UserPortfolioInfoController | AdminAuth | none found | stub (501 until AWS_REGION is set) |

## Module router: api/ClientManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/client/getkyc` | inline -> GetKYCCustomer() | UserAuth | none found | live |
| POST | `/client/addkyc` | inline -> AddKYCCustomer() | UserAuth | ClientManagement/KYCClient.js (fragment) | live |
| GET | `/client/get-customers` | inline -> GetCustomers() | UserAuth | none found | live |

## Module router: api/CronManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/crons/reports` | inline -> ReportsCron() | none | none found | live |
| GET | `/crons/holdings` | inline -> HoldingsCron() | none | none found | live |

## Module router: api/FundsManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/funds/history` | inline -> FundsHistory() | UserAuth | FundsManagement/FundsHistory.js | live |
| POST | `/funds/request` | inline -> FundsRequest() | UserAuth | FundsManagement/FundsRequest.js (fragment) | stub |
| GET | `/funds/request` | inline -> GetFundsRequest() | none | BrokerManagement/FundsRequestView.js (fragment) | live |
| PUT | `/funds/request` | inline -> ConfirmFundsRequest() | none | BrokerManagement/FundsRequestView.js (fragment) | stub |

## Module router: api/Pay

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| POST | `/pay/payin` | Payin | none | none found | live |
| POST | `/pay/payout` | Payout | none | none found | live |

## Module router: api/Purchase

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| POST | `/purchase/order` | inline -> InitiatePayment() | none | none found | live (501 until RAZORPAY_ID/RAZORPAY_SECRET is set) |
| POST | `/purchase/success` | inline -> VerifyPayment() | none | none found | live (501 until RAZORPAY_ID/RAZORPAY_SECRET is set) |

## Module router: api/Rebalance

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| POST | `/smallcase/portfolio` | FetchStrategyStock | none | none found | live |
| POST | `/smallcase/bulkportfolio` | BulkRebalance | UserAuth | Body/MenuSection/PortfolioComponents/SmallcaseCustomerTable.js (fragment) | stub |
| POST | `/smallcase/singleportfolio` | SingleRebalance | UserAuth | none found | stub |
| GET | `/smallcase/min_cash` | FindMinCash | none | none found | live |
| POST | `/smallcase/apply_config` | ApplySmallcaseConfig | none | none found | live |
| GET | `/smallcase/unapply` | UnApplySmallcaseOrder | none | none found | live |
| GET | `/smallcase/activated_portfolio` | ActivatedPortfolio | none | none found | live |
| GET | `/smallcase/customers` | GetSmallCaseCustomers | UserAuth | none found | live |

## Module router: api/Research

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| POST | `/research_news` | inline -> sendNews() | none | none found | live |
| POST | `/research_trending` | inline -> sendTrending() | none | none found | live |
| POST | `/increment_download` | inline -> incrementDownload() | none | none found | live |

## Module router: api/RolesManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/roles/internal` | inline -> GetInternalUsers() | UserAuth | none found | live |
| POST | `/roles/internal` | inline -> AddInternalUser() | UserAuth | RolesManagement/RoleAddition.js (fragment) | live |
| GET | `/roles/external` | inline -> GetExternalCustomers() | UserAuth | none found | live |

## Module router: api/SchemePortfolio

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/scheme` | inline -> GetSchemePortfolio() | UserAuth | none found | stub |

## Module router: api/Stock

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/stock/:query/:type?` | inline -> AutoComplete() | none | AdminManagement/AdminDashboard/AdminStockSearch.jsx (fragment); Header/Header.js (fragment); StocksManagement/StockSearch.jsx (fragment); TransactionManagement/OrderEntry.js (fragment) | stub |

## Module router: api/StockChartData

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/stockdata` | inline -> GetStockData() | none | Body/ChartContainer.js (fragment); StocksManagement/StockChartContainer.jsx (fragment) | live |

## Module router: api/StocksToWatch

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/stockstowatch` | getStocks | none | none found | live |

## Module router: api/SupportTickets

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/support-tickets/conversation/:ticketId` | getConversation | none | RaiseTicket/RaiseTicket.js | stub |
| POST | `/support-tickets/conversation/:ticketId` | addMessage | none | RaiseTicket/RaiseTicket.js | stub |
| POST | `/support-tickets/conversation/:ticketId/files` | addMessageWithFiles | none | RaiseTicket/RaiseTicket.js | stub |

## Module router: api/TaskManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/task` | inline -> GetTasks() | UserAuth | none found | stub |
| POST | `/task` | inline -> AddNewTasks() | UserAuth | none found | live |
| DELETE | `/task` | inline -> DeleteTask() | UserAuth | none found | live |
| PUT | `/task` | inline -> UpdateTaskComplete() | UserAuth | none found | live |

## Module router: api/TradesManagement

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/trades/broker` | inline -> GetBrokerTrades() | none | none found | live |
| POST | `/trades/upload` | inline -> ExecuteTrades() | none | none found | live |

## Module router: api/UCCRegistration

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/ucc/user-data` | inline -> GetUserBasicData() | UserAuth | AccountComponents/ActivationAuth.js; UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| POST | `/ucc/submit` | inline -> SubmitUCCRegistration() | UserAuth | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| POST | `/ucc/kyc-check` | inline -> CheckKYCStatus() | UserAuth | AccountComponents/ActivationAuth.js | live (501 until AWS_REGION is set) |
| POST | `/ucc/save` | inline -> uploadToS3() | UserAuth | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/save` | inline -> downloadFromS3() | UserAuth | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| POST | `/ucc/kyc-register` | inline -> RegisterKYC() | UserAuth | AccountComponents/ActivationAuth.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/gender` | inline -> GetGenderOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/relation` | inline -> GetRelationOfGaurdiantoMinorOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/nominee-relation` | inline -> GetNomineeRelationOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/state` | inline -> GetStateOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/country` | inline -> GetCountryOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/occupation` | inline -> GetOccupationOptions() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |
| GET | `/ucc/options/mobile-email-declaration-flag` | inline -> GetMobileEmailDeclarationFlag() | none | UCCRegistration/UCCRegistration.js | live (501 until AWS_REGION is set) |

## Module router: api/WatchList

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/fetch_watchlist` | api/WatchList/watchlist.js fetchValue (fixed: no holdings merge) | UserAuth | Body/CashPosition/WatchList.js (fragment); PrivateTrading/api.js | live |
| POST | `/push_watchlist` | api/WatchList/watchlist.js pushValue (validated, one transaction) | UserAuth | Body/CashPosition/WatchList.js (fragment); PrivateTrading/api.js | live |
| GET | `/get_quantity/:code` | inline -> getQuantity() | UserAuth | none found | live |

## Explicit routes (router/index.js)

| Method | Path | Handler | Auth | Evidence (frontend file) | Status |
|---|---|---|---|---|---|
| GET | `/health` | health (inline) | none | n/a (health check, no frontend caller) | live |
| POST | `/access/login` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessLogin.js (fragment) | live |
| POST | `/access/validatecotp` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessLogin.js (fragment) | live |
| POST | `/access/sendotp` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSuperLogin.js (fragment); AdminManagement/AdminLogin.js (fragment); KYCManagement/KYCForm.js (fragment); RolesManagement/RoleAddition.js (fragment) | live |
| POST | `/access/validateotp` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSuperLogin.js (fragment); AdminManagement/AdminLogin.js (fragment); KYCManagement/KYCForm.js (fragment) | live |
| POST | `/access/sendotp/token` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessCustomerToken.js | live |
| POST | `/access/validateotp/token` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessCustomerToken.js | live |
| GET | `/access/accounts` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | EmailAuth | AccessManagement/AccessSuperLogin.js (fragment); Header/HeaderOptions.js (fragment) | live |
| GET | `/access/credentials` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | EmailAuth | AccessManagement/AccessSuperLogin.js (fragment) | live |
| GET | `/access/checkadmin` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | AdminAuth | AdminManagement/AdminAuth.js | live |
| POST | `/access/logout` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | UserAuth | Header/HeaderOptions.js (fragment) | live |
| POST | `/access/reset/validate` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessPasswordReset.js (fragment) | live |
| POST | `/access/reset/otp` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessPasswordReset.js (fragment) | live |
| POST | `/access/reset/password` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessPasswordReset.js (fragment) | 501 (service lost) |
| POST | `/access/signup/validateotp` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSignup.js (fragment); AccessManagement/AccessSignupNew.js (fragment) | live |
| POST | `/access/signup/validatepan` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSignupNew.js (fragment) | 501 (service lost) |
| GET | `/access/signup/getpan` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSignupNew.js (fragment) | 501 (service lost) |
| POST | `/access/signup/account` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | none | AccessManagement/AccessSignup.js (fragment); AccessManagement/AccessSignupNew.js (fragment) | live |
| GET | `/checktoken` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | UserAuth | AccountComponents/Auth.js | live |
| GET | `/getuserinfo` | api/AccessManagement/routes.js (see ROUTE_MAP.md) | UserAuth | MainPage.js | live |
| GET | `/dashboard` | api/Dashboard/index.js (rebuilt) | UserAuth | Dashboard/Dashboard.js | live |
| GET | `/account/portfolio` | api/Account/index.js (rebuilt) | UserAuth | PortfolioManagement/PortfolioManagement.js | live |
| GET | `/account/orders` | api/Account/index.js (rebuilt) | UserAuth | TransactionManagement/TransactionManagement.js | live |
| GET | `/account/funds` | api/Account/index.js (rebuilt) | UserAuth | FundsManagement/FundsManagement.js | live |
| POST | `/account/funds/request` | api/Account/index.js (rebuilt; records a Pending request only) | UserAuth | FundsManagement/FundsManagement.js | live |
| GET | `/account/mf` | api/Account/index.js (rebuilt) | UserAuth | MFManagement/MFManagement.js | live |
| GET | `/account/reports/gains` | api/Account/index.js (rebuilt) | UserAuth | ReportManagement/ReportManagement.js | live |
| GET | `/account/family` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| POST | `/account/family` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| GET | `/account/family/:id` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| PATCH | `/account/family/:id` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| DELETE | `/account/family/:id` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| POST | `/account/family/:id/invite` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| POST | `/account/family/:id/verify` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| DELETE | `/account/family/:id/members/:account` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| POST | `/account/family/:id/leave` | api/Account/Family.js (rebuilt; members added only with their emailed code) | UserAuth | FamilyManagement/FamilyPortfolios.js | live |
| GET | `/account/support` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| POST | `/account/support` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| GET | `/account/support/:id` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| POST | `/account/support/:id/reply` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| POST | `/account/support/:id/close` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| GET | `/account/support/:id/files/:fileId` | api/Account/Support.js (rebuilt; owner-only, files checked by content) | UserAuth | RaiseTicket/RaiseTicket.js | live |
| GET | `/account/mf-watchlist` | api/Account/MfWatchlist.js (rebuilt; AMFI NAVs with dates) | UserAuth | MFWatchlistManagement/MFWatchlistManagement.jsx | live |
| GET | `/account/mf-watchlist/search` | api/Account/MfWatchlist.js (rebuilt; AMFI NAVs with dates) | UserAuth | MFWatchlistManagement/MFWatchlistManagement.jsx | live |
| POST | `/account/mf-watchlist` | api/Account/MfWatchlist.js (rebuilt; AMFI NAVs with dates) | UserAuth | MFWatchlistManagement/MFWatchlistManagement.jsx | live |
| DELETE | `/account/mf-watchlist/:code` | api/Account/MfWatchlist.js (rebuilt; AMFI NAVs with dates) | UserAuth | MFWatchlistManagement/MFWatchlistManagement.jsx | live |
| POST | `/backoffice/sendotpemail` | SendOTPEmail | none | Backoffice/BackofficeLogin.js (fragment) | live |
| POST | `/backoffice/validateotp` | ValidateOTPEmail | none | Backoffice/BackofficeLogin.js (fragment) | live |
| GET | `/backoffice/auth` | gap responder | BackofficeAuth | Backoffice/BackofficeAuth.js | stub |
| GET | `/backoffice/dealer/customers` | gap responder; candidate: Backoffice/services/Customer.GetCustomers() | BackofficeAuth | Backoffice/Dealer/GenerateOrders.js | stub |
| POST | `/backoffice/dealer/placeorder` | gap responder; candidate: PlaceSingleOrder or PlaceBulkOrder (ambiguous; money path) | BackofficeAuth | Backoffice/Dealer/GenerateOrders.js (fragment) | stub |
| GET | `/backoffice/dealer/trades` | gap responder | BackofficeAuth | Backoffice/Dealer/OrderConfirmation.js | stub |
| GET | `/backoffice/dealer/files` | Backoffice/GetOrderFiles | BackofficeAuth | TransactionManagement/OrderFiles.js | live |
| GET | `/bonds/search/:search` | gap responder; candidate: none (GetBondsDetail(isin)* is a detail lookup, not a search) | none | AdminManagement/OrdersManagement/BondsCustomSearch.jsx (fragment) | stub |
| GET | `/broking/orderbook` | gap responder; candidate: Broking/GetOrderBook(account_code) | UserAuth | StrategyManagement.js/CustomerTransactions.js (fragment) | stub |
| GET | `/broking/portfolio` | gap responder; candidate: Broking/GetHoldings(account_code) | UserAuth | StrategyManagement.js/CustomerPortfolio.js (fragment) | stub |
| GET | `/broking/position` | gap responder; candidate: Broking/GetPosition(account_code) | UserAuth | StrategyManagement.js/CustomerPosition.js (fragment) | stub |
| GET | `/clientinfo/customer` | getCustomer (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | Dashboard/Dashboard.js, Header/HeaderOptions.js, FamilyManagement/FamilyPortfolioDetails.js | stub |
| GET | `/clientinfo/superuser` | getSuperUser (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | Dashboard/Dashboard.js, Header/HeaderOptions.js, FamilyManagement/FamilyPortfolioDetails.js | stub |
| GET | `/clientinfo/accountdetails` | getAccount (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | none | Dashboard/DashboardBottom.js (fragment) | stub |
| GET | `/clientinfo/activation` | getActivation (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | AccountComponents/ActivationAuth.js | stub |
| POST | `/clientinfo/activation` | generateActivation (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | AccountComponents/ActivationAuth.js | stub |
| GET | `/clientinfo/brokers` | getClientBrokers (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | none | Backoffice/Dealer/GenerateOrders.js (fragment); FundsManagement/FundsRequest.js; TransactionManagement/OrderEntry.js (fragment) | stub |
| GET | `/clientinfo/cashposition` | getCashPosition (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | none | Body/AppPopups/StockOrderPopup/StockOrderPopup.js (fragment); Body/CashPosition/WatchList.js (fragment); FundsManagement/FundsRequest.js; StrategyManagement.js/CustomerPosition.js (fragment); hooks/useCustomerCash.js | stub |
| GET | `/clientinfo/fyears` | getFYearsHandler (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | none | ReportManagement/ReportGenerate.js (fragment) | stub |
| GET | `/clientinfo/indices` | getIndices (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | Body/TopStocks/TopStocks.js | stub |
| GET | `/clientinfo/notifications` | getNotifications (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | Header/Notifications.js | stub |
| GET | `/clientinfo/stockqunatity` | getQuantity (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | none | Body/AppPopups/StockOrderPopup/StockOrderPopup.js (fragment) | stub |
| GET | `/clientinfo/swiftaccount` | getSwift (in ClientInfo/index.js, not exported yet) _(goes live once exported)_ | UserAuth | FundsManagement/FundsRequest.js; ReportManagement/ReportDashboard.js (fragment); hooks/useAccount.js | stub |
| GET | `/LatestPriceIndex/:symbol` | LatestPriceIndex (in Common/index.js, not exported yet) _(goes live once exported)_ | none | exports/IndexPrice.js | stub |
| GET | `/GetStockConfig/:code` | GetStockConfigHandler (in Common/index.js, not exported yet) _(goes live once exported)_ | none | exports/GetStockConfig.js | stub |
| GET | `/GetScripInfo/:exchange/:token` | GetScripInfoHandler (in Common/index.js, not exported yet) _(goes live once exported)_ | none | Body/AppPopups/StockOrderPopup/StockOrderPopup.js (fragment); TransactionManagement/OrdersComponents/OrderTypePopup.js (fragment) | stub |
| GET | `/StockDetails/:symbol` | GetStockDetailsHandler (in Common/index.js, not exported yet) _(goes live once exported)_ | none | Body/AppPopups/StockOrderPopup/StockOrderPopup.js (fragment); hooks/useStockInfo.js | stub |
| GET | `/Indices` | GetAllIndices (in Common/index.js, not exported yet) _(goes live once exported)_ | none | Body/AppPopups/IndexSelectPopup/IndexSelectPopup.js (fragment) | stub |
| POST | `/SaveUserIndices` | SaveUserIndices (in Common/index.js, not exported yet) _(goes live once exported)_ | UserAuth | Body/AppPopups/IndexSelectPopup/IndexSelectPopup.js (fragment) | stub |
| GET | `/detailed_view/technical/:exchange/:code` | Technicals | none | StocksManagement/StocksManagement.js (fragment) | live |
| GET | `/feeds` | gap responder; candidate: NewsFeed/google_feeds GetFeed(symbol) (not exported) | none | StocksManagement/StocksManagement.js (fragment) | stub |
| GET | `/googlefeeds` | gap responder; candidate: NewsFeed/google_feeds GetGoogleFeeds(symbols) (not exported) | none | Dashboard/DashboardNews.js | stub |
| GET | `/family` | gap responder | UserAuth | FamilyManagement/FamilyPortfolios.js (fragment); ReportManagement/ReportDashboard.js (fragment) | stub |
| POST | `/family` | gap responder; candidate: AddFamilyPortfolio(super_user_code, portfolio_name) | UserAuth | FamilyManagement/NewFamilyPortfolio.js (fragment) | stub |
| DELETE | `/family` | gap responder; candidate: DeletePortfolio(portfolio_id) | UserAuth | FamilyManagement/FamilyPortfolioDetails.js (fragment) | stub |
| POST | `/family/addcustomer` | gap responder; candidate: AddCustomerToPortfolio(portfolio_id, portfolio_customer) | UserAuth | FamilyManagement/FamilyCustomerAdd.js (fragment) | stub |
| POST | `/family/deletecustomer` | gap responder; candidate: DeleteCustomerFromPortfolio(portfolio_id, portfolio_customer) | UserAuth | FamilyManagement/FamilyPortfolioDetails.js (fragment) | stub |
| POST | `/family/renameportfolio` | gap responder; candidate: UpdateFamilyPortfolio(super_user_code, portfolio_id, portfolio_name) | UserAuth | FamilyManagement/RenameFamilyPortfolio.js (fragment) | stub |
| GET | `/family/portfolio` | gap responder; candidate: GetFamilyPortfolioData(portfolio_id) | UserAuth | FamilyManagement/FamilyPortfolioDetails.js (fragment) | stub |
| GET | `/family/sector` | gap responder; candidate: GetFamilySectorData(portfolio_id, extra_account_codes) | UserAuth | FamilyManagement/FamilyPortfolioDetails.js (fragment) | stub |
| GET | `/kyc/customer` | gap responder; candidate: KYCManagement GetCustomer(token) | none | KYCManagement/KYCManagement.js | stub |
| POST | `/kyc/save` | gap responder; candidate: SaveKYCChanges(pan, token, data) | none | KYCManagement/KYCForm.js (fragment) | stub |
| GET | `/mf/search/:query` | SearchMFController _(handler is a gap-mode stub)_ | UserAuth | MFManagement/MFSearch.jsx (fragment) | stub |
| POST | `/mf/add` | gap responder; candidate: InsertWatchlist(account_code, isin, scheme_code, unique_no) | UserAuth | MFManagement/Filter.jsx | stub |
| GET | `/mf/benchmark/get` | gap responder; candidate: GetBenchmarkList() | UserAuth | MFManagement/Portfolio.jsx | stub |
| GET | `/mf/benchmark/get/:benchmark` | gap responder; candidate: GetBenchmarkData (file has no exports) | UserAuth | MFManagement/MFChartContainer.js.js (fragment); MFManagement/Portfolio.jsx | stub |
| GET | `/mf/fetchorderbyinternalreferenceno` | gap responder | UserAuth | MFManagement/UtrSubmit.jsx | stub |
| GET | `/mf/filter/category` | gap responder; candidate: GetCategory() | UserAuth | MFManagement/Filter.jsx | stub |
| GET | `/mf/filter/category/data` | gap responder | UserAuth | MFManagement/Filter.jsx | stub |
| GET | `/mf/latestnav/:isin` | gap responder; candidate: GetNav(isin) | UserAuth | MFManagement/Portfolio.jsx | stub |
| GET | `/mf/navdata/get/:isin` | gap responder; candidate: GetMFChartDetails (file has no exports) | UserAuth | MFManagement/MFChartContainer.js.js | stub |
| GET | `/mf/orderbook` | gap responder; candidate: GetMfOrderbook(account_code) | UserAuth | MFManagement/Transaction.jsx | stub |
| GET | `/mf/portdata` | gap responder; candidate: GetUnitisedNav.calculateUnitisedNAV (not exported) | UserAuth | MFManagement/Portfolio.jsx, MFManagement/MFChartContainer.js.js | stub |
| GET | `/mf/portfolio` | gap responder; candidate: GetPortFolioDetails.getPortfolioSummary (not exported) | UserAuth | Dashboard/Dashboard.js (fragment); MFManagement/Portfolio.jsx | stub |
| GET | `/nse/get-client-account` | getClientMasterReportController | UserAuth | MFManagement/{Sip,SipTransaction,Transaction,Account}.jsx | live |
| GET | `/nse/get-mandate-data` | getMandateDataController | UserAuth | MFManagement/Portfolio.jsx; MFManagement/Account.jsx, MFManagement/Portfolio.jsx | live |
| POST | `/nse/mandate-registration` | MandateRegistrationController | UserAuth | MFManagement/Account.jsx | live |
| POST | `/nse/resend-mandate-auth` / `/nse//resend-mandate-auth` | ResendMandateAuthLinkController | UserAuth | MFManagement/Account.jsx | live |
| POST | `/nse/post-utr` | PostUtrNumberController | UserAuth | MFManagement/UtrSubmit.jsx | live |
| GET | `/order/userhistory` | Orders/GetOrderHistory | UserAuth | TransactionManagement/OrdersHistory.js (fragment) | live |
| GET | `/order/usertrade` | Orders/GetTrades | UserAuth | TransactionManagement/TradeBook.js | live |
| GET | `/order/usertransaction` | Orders/GetTransactions | UserAuth | StrategyManagement.js/MACTransactions.js (fragment) | live |
| GET | `/order/trade` | gap responder; candidate: GetTrade (exists, but reads account_code/user_role_type from the query, which the web app does not send) | UserAuth | hooks/useTradeInfo.js | stub |
| POST | `/order/entry` | Orders/OrderEntry | UserAuth | TransactionManagement/ManagedHoldings.js (fragment) | live |
| POST | `/order/modify` | Orders/ModifyOrder | UserAuth | StrategyManagement.js/CustomerTransactions.js (fragment); TransactionManagement/OrdersComponents/TradeItem.js (fragment) | live |
| POST | `/order/cancel` | Orders/CancelOrder | UserAuth | StrategyManagement.js/CustomerTransactions.js (fragment); TransactionManagement/OrdersComponents/TradeItem.js (fragment) | live |
| GET | `/order/files` | Orders/GetOrderFiles | UserAuth | TransactionManagement/OrderFiles.js | live |
| DELETE | `/order/file` | gap responder; candidate: DeleteOrderFile(file_id) | UserAuth | TransactionManagement/OrderFiles.js | stub |
| GET | `/order/holdings/managed` | gap responder; candidate: GetManagedHoldingsDiff (not exported) | UserAuth | TransactionManagement/ManagedHoldings.js | stub |
| GET | `/order/routed` | gap responder; candidate: GetRoutedOrders(account_code) | none | exports/GetPendingOrders.js | stub |
| POST | `/portfolio` | gap responder; candidate: Portfolios/Portfolio(portfolioName, account_code) | none | Backoffice/Dealer/GenerateOrders.js (fragment); StrategyManagement.js/CustomerPortfolioV2.js; StrategyManagement.js/MACPortfolio.js | stub |
| GET | `/portfolio/customers` | gap responder; candidate: GetMACustomers or GetFundPortfolioCustomers (ambiguous) | UserAuth | Body/AppPopups/StockOrderPopup/StockOrderPopup.js (fragment); Dashboard/DashboardBottom.js (fragment); FundsManagement/FundsRequest.js; TransactionManagement/OrderEntry.js (fragment) | stub |
| GET | `/portfolio/all_customers` | gap responder; candidate: GetAllCustomers(account_code) | UserAuth | ReportManagement/ReportDashboard.js (fragment) | stub |
| POST | `/sector` | gap responder; candidate: Sector.GetSector(account_code, portfolioName) | none | Body/MenuSection/PortfolioComponents/PerformanceAnalytics.js (fragment) | stub |
| GET | `/reports/history` | gap responder; candidate: GetReportHistory(user_code) | UserAuth | ReportManagement/ReportHistory.js | stub |
| GET | `/reports/schedule` | gap responder; candidate: GetReportSchedule(user_code) | UserAuth | ReportManagement/ReportSchedule.js (fragment) | stub |
| DELETE | `/reports/schedule` | gap responder; candidate: DeleteReportSchedule(user_code, report_id) | UserAuth | ReportManagement/ReportSchedule.js (fragment) | stub |
| GET | `/fetch_smallcase` | FetchSmallCaseDetails (in SmallCase/controller/FetchSmallCase.js, not exported yet) _(goes live once exported)_ | UserAuth | Body/MenuSection/SmallCase.js | stub |
| POST | `/fetch_backtest_result` | FetchBackTestResult (in SmallCase/controller/FetchSmallCase.js, not exported yet) _(goes live once exported)_ | none | Body/MenuSection/SmallCase.js (fragment) | stub |
| POST | `/check_strategy` | CheckStrategy.sendValue (in SmallCase/controller/CheckStrategy.js, not exported yet) _(goes live once exported)_ | UserAuth | Body/MenuSection/SmallCaseComponents/SmallCaseStrategy.js (fragment) | stub |
| POST | `/delete_smallcase` | gap responder; candidate: DeleteStrategy(account_code, smallcase_id) | UserAuth | Body/MenuSection/SmallCase.js (fragment) | stub |
| GET | `/support/subjects` | GetTicketSubjects | none | RaiseTicket/RaiseTicket.js | live |
| GET | `/support/tickets` | GetTickets _(handler is a gap-mode stub)_ | UserAuth | RaiseTicket/RaiseTicket.js | stub |
| POST | `/support/ticket` | CreateTicket _(handler is a gap-mode stub; CreateTicket module needs AWS_REGION to load; multer/auth setup lost)_ | none | RaiseTicket/RaiseTicket.js | stub |

## Frontend calls with no route

None. Every API call found in arthvault-web/src matches a route above.
