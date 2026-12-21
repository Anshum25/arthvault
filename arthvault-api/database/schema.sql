-- =============================================================================
-- Arthvault API - database schema (INFERRED FROM CODE)
-- =============================================================================
-- No original DDL was recovered. Every table, column, type and key below was
-- reconstructed from the SQL the backend issues (api/, exports/, connection/).
-- See database/README.md for the method, conventions and known gaps.
--
-- Conventions
--   * CREATE TABLE IF NOT EXISTS, ENGINE=InnoDB, utf8mb4.
--   * Every non-key column is NULLable (inserts in the code often omit columns).
--   * Keys are declared only where the code relies on them (ON DUPLICATE KEY,
--     REPLACE INTO, auto-generated ids omitted from INSERTs, upsert /
--     delete-then-insert / insert-if-absent patterns). Weaker "single row"
--     lookups get a plain INDEX instead of a UNIQUE key.
--   * Tables with no evidenced primary key get a surrogate `id` BIGINT
--     AUTO_INCREMENT PRIMARY KEY. Where the code INSERTs positionally
--     (INSERT INTO t VALUES (...) with no column list) that id is INVISIBLE so
--     the positional column count still matches. INVISIBLE columns need
--     MariaDB >= 10.3 or MySQL >= 8.0.23.
--   * Table names keep the exact case used in the code (matters on Linux,
--     where lower_case_table_names=0).
--   * The legacy "swiftfolios_" table prefix is kept on purpose: the code
--     queries those names, so renaming would need a code change first.
-- =============================================================================

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- Accounts, roles, auth
-- -----------------------------------------------------------------------------

-- inferred from: AdminManagement/services/{GetAccountCode,GetCustomerActivationData,GetDashboardStats,GetSuperUser,GetSuperUserData,InsertSuperUserData,SearchUser,UpdateSuperUser,ValidateEmail,ValidateSuperUserData}.js, AdminManagement/controller/{AddSuperUser,GetSuperUser}.js, RolesManagement/controller/{AddInternalUser,GetInternalUsers,GetExternalCustomers}.js, AccessManagement/controller/{GetCredentials,GetAccounts,AppController,UserInfo,MobileOTP,SendEmailOTP,ValidateMobileOTP,ValidatePAN}.js, ClientInfo/{GetAccountDetails,GetBulkAccountDetails,GetSwiftAccount,GetUserCredentials,GetClientDetails}.js, ClientManagement/controller/GetCustomers.js, FamilyPortfolio/controller/SendCustomerOTP.js, Orders/controller/{GetOrderFiles,ManagedOrders,GetManagedHoldingsDiff}.js, Backoffice/{controller/GetOrderFiles,services/Customer}.js, TradesManagement/controller/GetBrokerTrades.js, FundsManagement/services/FundsHistory.js, Portfolios/controller/{GetAllCustomers,GetMACustomers,GetFundPortfolioCustomers}.js, ReportsManagement/controller/{FactSheetReport,GetReportHistory,GetReportSchedule}.js, UCCRegistration/controller/GetUserBasicData.js, Auth/UserAuth.js, Common/{GenerateAccountCode,UserExists}.js
-- account_code = role prefix + 7 random digits (e.g. BRC1892301). email is NOT unique (GetAccounts returns several accounts per email).
CREATE TABLE IF NOT EXISTS `swiftfolios_accounts` (
  `account_code`    VARCHAR(64)  NOT NULL,
  `name`            VARCHAR(255) NULL,
  `mobile`          VARCHAR(32)  NULL,
  `email`           VARCHAR(255) NULL,
  `user_role`       VARCHAR(32)  NULL,
  `status`          VARCHAR(32)  NULL,
  `pan`             VARCHAR(64)  NULL,
  `super_user_code` VARCHAR(64)  NULL,
  PRIMARY KEY (`account_code`),
  KEY `idx_sa_email` (`email`),
  KEY `idx_sa_mobile` (`mobile`),
  KEY `idx_sa_pan` (`pan`),
  KEY `idx_sa_super_user_code` (`super_user_code`),
  KEY `idx_sa_user_role` (`user_role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/UserRoles.js, Auth/UserAuth.js, AdminManagement/services/{GetBrokerRoles,GetSuperUserData}.js, AccessManagement/controller/GetAccounts.js, ClientManagement/controller/GetCustomers.js
-- role_access is split on '|' for EVERY row in Common/UserRoles.js, so a NULL crashes all role lookups: it defaults to ''.
CREATE TABLE IF NOT EXISTS `swiftfolios_roles` (
  `role_code`   VARCHAR(64)  NOT NULL,
  `role_name`   VARCHAR(255) NULL,
  `role_type`   VARCHAR(32)  NULL,
  `role_title`  VARCHAR(255) NULL,
  `role_access` TEXT         NULL DEFAULT '',
  PRIMARY KEY (`role_code`),
  KEY `idx_sr_role_title` (`role_title`),
  KEY `idx_sr_role_type` (`role_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/{ActivateEquityVertical,GetCustomerActivationData,UpdateCustomerData,VerticalActivationSet}.js, ClientInfo/ClientActivation.js, Portfolios/controller/{GetAllCustomers,GetFundPortfolioCustomers}.js
-- (account_code, vertical) is insert-if-absent (ClientActivation) / delete-then-insert (VerticalActivationSet).
CREATE TABLE IF NOT EXISTS `swiftfolios_vertical_activation` (
  `id`                   BIGINT      NOT NULL AUTO_INCREMENT,
  `account_code`         VARCHAR(64) NULL,
  `vertical`             VARCHAR(64) NULL,
  `status`               VARCHAR(32) NULL,
  `input_timestamp`      DATETIME    NULL,
  `activation_timestamp` DATETIME    NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sva_account_vertical` (`account_code`, `vertical`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/{CustomeIdSet,GetCustomerIds}.js, AccessManagement/controller/{UserInfo,ResetPassword,ValidateCustomerOTP,CustomerLogin}.js
-- One row per account_code (delete-then-insert); customer_id is the login id (LIMIT 1 lookups, uniqueness list). login_timestamp NULL = first login.
CREATE TABLE IF NOT EXISTS `swiftfolios_customer_accounts` (
  `account_code`      VARCHAR(64)  NOT NULL,
  `customer_id`       VARCHAR(64)  NULL,
  `customer_password` VARCHAR(512) NULL,
  `login_timestamp`   DATETIME     NULL,
  PRIMARY KEY (`account_code`),
  UNIQUE KEY `uq_sca_customer_id` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/{GetDealer,GetDealerAccountCode,InsertOrUpdateDealer}.js, AdminManagement/controller/DealerManager.js, AccessManagement/controller/{SendEmailOTP,ValidateOTP}.js, Backoffice/services/GetAccount.js
-- Upsert keyed on account_code ('DLR' + 7 digits).
CREATE TABLE IF NOT EXISTS `swiftfolios_dealer_accounts` (
  `account_code` VARCHAR(64)  NOT NULL,
  `email`        VARCHAR(255) NULL,
  `mobile`       VARCHAR(20)  NULL,
  `name`         VARCHAR(255) NULL,
  PRIMARY KEY (`account_code`),
  KEY `idx_sda_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/GetSuperAdminData.js, AdminManagement/controller/SuperAdminManager.js, AccessManagement/controller/{SendEmailOTP,ValidateOTP}.js
CREATE TABLE IF NOT EXISTS `swiftfolios_admin_accounts` (
  `account_code` VARCHAR(64)  NOT NULL,
  `email`        VARCHAR(255) NULL,
  PRIMARY KEY (`account_code`),
  KEY `idx_saa_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AccessManagement/controller/{SignupAccount,SignupValidation,AppController}.js, AdminManagement/services/{UpdateUserData,UserData}.js, UCCRegistration/controller/GetUserBasicData.js, ClientManagement/controller/GetCustomers.js, Backoffice/controller/{Fetch,OnboardClient}.js
-- AdminManagement UpdateUserData builds SET from request-body keys, so more columns may be needed. ClientID is not a PK: SignupAccount inserts without it.
CREATE TABLE IF NOT EXISTS `user_accounts` (
  `id`                BIGINT        NOT NULL AUTO_INCREMENT,
  `ClientID`          VARCHAR(64)   NULL,
  `primaryname`       VARCHAR(255)  NULL,
  `pan`               VARCHAR(16)   NULL,
  `primaryemail`      VARCHAR(255)  NULL,
  `mobile`            VARCHAR(20)   NULL,
  `address`           TEXT          NULL,
  `aadhaar_no`        VARCHAR(16)   NULL,
  `pan_image`         VARCHAR(1024) NULL,
  `aadhaar_image`     VARCHAR(1024) NULL,
  `bank_cheque_image` VARCHAR(1024) NULL,
  `status`            VARCHAR(32)   NULL,
  `input_timestamp`   DATETIME      NULL,
  `activation_date`   DATETIME      NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ua_pan` (`pan`),
  KEY `idx_ua_primaryemail` (`primaryemail`),
  KEY `idx_ua_clientid` (`ClientID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/ChangeStatusKYC.js, KYCManagement/controller/{GetCustomer,SaveKYCChanges}.js, RolesManagement/controller/GetExternalCustomers.js, ClientManagement/controller/{AddKYCCustomer,GetKYCCustomer}.js, Backoffice/services/Customer.js, Portfolios/controller/GetMACustomers.js
CREATE TABLE IF NOT EXISTS `customer_kyc` (
  `id`              BIGINT        NOT NULL AUTO_INCREMENT,
  `account_code`    VARCHAR(64)   NULL,
  `super_user_code` VARCHAR(64)   NULL,
  `pan`             VARCHAR(16)   NULL,
  `kyc_form_id`     VARCHAR(255)  NULL,
  `status`          VARCHAR(32)   NULL,
  `kyc_file`        VARCHAR(1024) NULL,
  `mci_file`        VARCHAR(1024) NULL,
  `signed_kyc_file` VARCHAR(1024) NULL,
  `comments`        TEXT          NULL,
  PRIMARY KEY (`id`),
  KEY `idx_kyc_account_code` (`account_code`),
  KEY `idx_kyc_pan` (`pan`),
  KEY `idx_kyc_super_user_pan` (`super_user_code`, `pan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AccessManagement/controller/{AppController,ValidateCustomerOTP}.js
-- Positional INSERT ... VALUES(account_code,pin,'0','0') ON DUPLICATE KEY UPDATE: exactly 4 columns, this order, PK on ACCOUNT_CODE.
CREATE TABLE IF NOT EXISTS `frontend_app_pin` (
  `ACCOUNT_CODE` VARCHAR(64) NOT NULL,
  `PIN`          VARCHAR(16) NULL,
  `LOGIN`        TINYINT(1)  NULL,
  `BLOCKED`      TINYINT(1)  NULL,
  PRIMARY KEY (`ACCOUNT_CODE`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AccessManagement/controller/{MobileOTP,SignupValidateOTP}.js
-- REPLACE INTO (mobile, otp) needs mobile to be the key.
CREATE TABLE IF NOT EXISTS `frontend_mobileotp` (
  `mobile` VARCHAR(20) NOT NULL,
  `otp`    VARCHAR(16) NULL,
  PRIMARY KEY (`mobile`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AccessManagement/controller/{SendEmailOTP,ValidateOTP,SignupValidateOTP}.js
-- REPLACE INTO (email, otp) needs email to be the key.
CREATE TABLE IF NOT EXISTS `frontend_emailotp` (
  `email` VARCHAR(255) NOT NULL,
  `otp`   VARCHAR(16)  NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Backoffice/controller/BackofficeLogin.js
-- Pre-provisioned dealer mobiles; code only UPDATEs otp WHERE mobile.
CREATE TABLE IF NOT EXISTS `backoffice_otp` (
  `mobile` VARCHAR(20)  NOT NULL,
  `otp`    VARCHAR(16)  NULL,
  `token`  VARCHAR(255) NULL,
  PRIMARY KEY (`mobile`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetUserToken.js, Backoffice/controller/{CashPos,AvailableStock}.js
CREATE TABLE IF NOT EXISTS `frontend_user_credentials` (
  `UserID` VARCHAR(64) NOT NULL,
  `Token`  TEXT        NULL,
  PRIMARY KEY (`UserID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetAdvisorToken.js, Backoffice/controller/Fetch.js (also arthvault-web/server/authenticate.js)
-- Extractors disagreed on the key (pan vs token), so both are plain indexes.
CREATE TABLE IF NOT EXISTS `frontend_token` (
  `id`          BIGINT      NOT NULL AUTO_INCREMENT,
  `token`       TEXT        NULL,
  `pan`         VARCHAR(16) NULL,
  `advisor_pan` VARCHAR(16) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ft_pan` (`pan`),
  KEY `idx_ft_token` (`token`(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Brokers and charges
-- -----------------------------------------------------------------------------

-- inferred from: RolesManagement/controller/GetExternalCustomers.js, AccessManagement/controller/{UserInfo,ResetPassword}.js, ClientInfo/{GetAccountDetails,GetBulkAccountDetails,GetUserBrokers,GetUserCredentials,GetBrokingCharges}.js, ClientInfo/TradingAPI/ExecuteAPIRoute.js, ClientManagement/controller/GetCustomers.js, Orders/controller/{ManagedOrders,GetManagedHoldingsDiff}.js, TradesManagement/controller/UpdateTrade.js, Portfolios/controller/GetPortfolio.js
-- Several rows per account_code (one per broker). Extractors disagreed on uniqueness, so indexes only.
CREATE TABLE IF NOT EXISTS `broker_config` (
  `id`                BIGINT        NOT NULL AUTO_INCREMENT,
  `account_code`      VARCHAR(64)   NULL,
  `broker`            VARCHAR(255)  NULL,
  `client_id`         VARCHAR(64)   NULL,
  `client_password`   VARCHAR(255)  NULL,
  `client_token`      TEXT          NULL,
  `cpcode`            VARCHAR(64)   NULL,
  `custody_user_code` VARCHAR(64)   NULL,
  `trading_code`      VARCHAR(64)   NULL,
  `dp_id`             VARCHAR(64)   NULL,
  `brokerage`         DECIMAL(18,4) NULL,
  `stt`               DECIMAL(18,4) NULL,
  `stamp_duty`        DECIMAL(18,4) NULL,
  `sebi_charges`      DECIMAL(18,4) NULL,
  `amc`               DECIMAL(18,4) NULL,
  `hurdle`            DECIMAL(18,4) NULL,
  `hwm`               DECIMAL(18,4) NULL,
  `gst`               DECIMAL(18,4) NULL,
  `perf_fee`          DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bc_account_client` (`account_code`, `client_id`),
  KEY `idx_bc_trading_code` (`trading_code`),
  KEY `idx_bc_broker` (`broker`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/{GetBroker,GetDistinctBroker,UpdateBroker}.js, Common/GetBrokerDetails.js, ClientInfo/GetUserBrokers.js, TradesManagement/controller/GetBrokerTrades.js, FundsManagement/services/FundsRequest.js
-- Upsert keyed on broker (UpdateBroker). Other contact columns may exist (rows are read with SELECT *).
CREATE TABLE IF NOT EXISTS `broker_contact` (
  `broker`         VARCHAR(255) NOT NULL,
  `type`           VARCHAR(32)  NULL,
  `system`         VARCHAR(255) NULL,
  `trading_method` VARCHAR(64)  NULL,
  `contact1`       VARCHAR(255) NULL,
  `contact2`       VARCHAR(255) NULL,
  `contact3`       VARCHAR(255) NULL,
  PRIMARY KEY (`broker`),
  KEY `idx_bct_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetBrokingCharges.js, TradesManagement/controller/UpdateTrade.js
CREATE TABLE IF NOT EXISTS `etf_stocks` (
  `id`     BIGINT      NOT NULL AUTO_INCREMENT,
  `symbol` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_etf_symbol` (`symbol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetBrokingCharges.js, TradesManagement/controller/UpdateTrade.js
-- NSE: one row per exchange (LIMIT 1); other exchanges: exactly one row per (exchange, series).
CREATE TABLE IF NOT EXISTS `turnover_tax_rates` (
  `id`                  BIGINT        NOT NULL AUTO_INCREMENT,
  `exchange`            VARCHAR(16)   NULL,
  `series`              VARCHAR(16)   NULL,
  `transaction_charges` DECIMAL(20,8) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ttr_exchange_series` (`exchange`, `series`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Equity orders, cash, funds
-- -----------------------------------------------------------------------------

-- inferred from: ClientInfo/{SaveOrderDetails,SaveOrderResponse,GetCashPosition,GetCustomerData,GetCustomerStockInfo,GetFinancialYears,GetStockQuantity,GetSuperUserData,GetSuperUserStats,GetUserPortfolio}.js, Orders/GetUserOrders.js, Orders/controller/{GetOrderFiles,OrderEntry,dbutils,ConfirmOrder,ModifyOrder,DeleteOrderFile,RemoveTrade,GetRoutedOrders,RouteBulkOrder,ExecuteBulkOrder,ManagedOrders}.js, Backoffice/controller/{GetOrderFiles,CashPos,CheckOrderStatus,Fetch,DownloadTrades,AvailableStock}.js, TradesManagement/controller/{GetBrokerTrades,ExecuteTrades}.js, AdminManagement/services/{GetDashboardStats,GetStock}.js, Portfolios/controller/{getOrderBook,getBulkOrderBook,GetCapitalGains,GetPortfolio,findIndex}.js, SmallCase/controller/StrategyPortfolio.js
-- tradeOrderID is never in an INSERT and is read back afterwards -> AUTO_INCREMENT PK.
-- Price/charge columns are VARCHAR: SaveOrderDetails/DownloadTrades insert '' into them, which a DECIMAL rejects in strict mode (GetDashboardStats also CASTs Net/Brokerage to DECIMAL).
-- order_type duplicates orderType: ModifyOrder.UpdateMarketOrder writes `order_type` (probable typo), kept so that query does not fail.
CREATE TABLE IF NOT EXISTS `order_book` (
  `tradeOrderID`                BIGINT        NOT NULL AUTO_INCREMENT,
  `userOrderID`                 VARCHAR(64)   NULL,
  `accountCode`                 VARCHAR(64)   NULL,
  `ClientID`                    VARCHAR(64)   NULL,
  `intermediaryCode`            VARCHAR(64)   NULL,
  `brokerCode`                  VARCHAR(64)   NULL,
  `CPCode`                      VARCHAR(64)   NULL,
  `portfolioName`               VARCHAR(255)  NULL,
  `Date`                        DATETIME      NULL,
  `TradeDate`                   DATE          NULL,
  `isin`                        VARCHAR(64)   NULL,
  `stockCode`                   VARCHAR(64)   NULL,
  `stockName`                   VARCHAR(255)  NULL,
  `Quantity`                    DECIMAL(18,4) NULL,
  `Side`                        VARCHAR(32)   NULL,
  `orderMode`                   VARCHAR(32)   NULL,
  `orderType`                   VARCHAR(32)   NULL,
  `order_type`                  VARCHAR(32)   NULL,
  `triggerprice`                VARCHAR(32)   NULL,
  `limitPrice`                  VARCHAR(32)   NULL,
  `trxnPrice`                   VARCHAR(32)   NULL,
  `grossValue`                  VARCHAR(32)   NULL,
  `Brokerage`                   VARCHAR(32)   NULL,
  `exchangeTransactionsCharges` VARCHAR(32)   NULL,
  `stampDuty`                   VARCHAR(32)   NULL,
  `STT`                         VARCHAR(32)   NULL,
  `SEBICharges`                 VARCHAR(32)   NULL,
  `IGST`                        VARCHAR(32)   NULL,
  `Net`                         VARCHAR(32)   NULL,
  `trxnRefNo`                   VARCHAR(64)   NULL,
  `omsOrderID`                  VARCHAR(64)   NULL,
  `Status`                      VARCHAR(32)   NULL,
  PRIMARY KEY (`tradeOrderID`),
  KEY `idx_ob_account_status_date` (`accountCode`, `Status`, `Date`),
  KEY `idx_ob_userorderid` (`userOrderID`),
  KEY `idx_ob_clientid` (`ClientID`),
  KEY `idx_ob_intermediary` (`intermediaryCode`),
  KEY `idx_ob_stockcode` (`stockCode`),
  KEY `idx_ob_isin` (`isin`),
  KEY `idx_ob_portfolio` (`portfolioName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Orders/controller/{dbutils,OrderQueue,ManagedOrders}.js, Broking/controller/GetOrderBook.js
-- order_id = order_book.tradeOrderID (1:1). order_info is JSON text.
CREATE TABLE IF NOT EXISTS `order_config` (
  `order_id`     VARCHAR(64)  NOT NULL,
  `api_order_id` BIGINT       NULL,
  `order_key`    VARCHAR(255) NULL,
  `order_type`   VARCHAR(32)  NULL,
  `order_info`   TEXT         NULL,
  PRIMARY KEY (`order_id`),
  KEY `idx_oc_api_order_id` (`api_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Orders/controller/{RouteBulkOrder,ConfirmOrder}.js
-- INSERT ... ON DUPLICATE KEY UPDATE on (order_id, account_code). confirmation_time is reset to '' so it is VARCHAR.
CREATE TABLE IF NOT EXISTS `order_confirmation_config` (
  `order_id`          VARCHAR(64) NOT NULL,
  `account_code`      VARCHAR(64) NOT NULL,
  `request_time`      DATETIME    NULL,
  `confirmation_time` VARCHAR(32) NULL,
  `customer_ip`       VARCHAR(64) NULL,
  PRIMARY KEY (`order_id`, `account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Orders/controller/{ExecuteBulkOrder,GetOrderFiles,DeleteOrderFile}.js, Backoffice/controller/GetOrderFiles.js
-- file_orders is a comma-separated list of tradeOrderIDs (FIND_IN_SET).
CREATE TABLE IF NOT EXISTS `managed_orders_files` (
  `file_id`        BIGINT        NOT NULL,
  `account_code`   VARCHAR(64)   NULL,
  `file_timestamp` DATETIME      NULL,
  `file_orders`    TEXT          NULL,
  `file_url`       VARCHAR(1024) NULL,
  PRIMARY KEY (`file_id`),
  KEY `idx_mof_account_code` (`account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Orders/controller/{GetManagedHoldingsDiff,ManagedOrders}.js
CREATE TABLE IF NOT EXISTS `managed_holdings` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(64)   NULL,
  `symbol`       VARCHAR(64)   NULL,
  `quantity`     DECIMAL(18,4) NULL,
  `price`        DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mh_account_symbol` (`account_code`, `symbol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetCashPosition.js, FundsManagement/services/ConfirmFundsRequest.js, Portfolios/controller/GetPortfolio.js
-- ConfirmFundsRequest INSERTs positionally with 5 values in this order, so the surrogate id is INVISIBLE.
CREATE TABLE IF NOT EXISTS `frontend_cash_managed` (
  `id`                      BIGINT        NOT NULL AUTO_INCREMENT INVISIBLE,
  `ACCOUNT_CODE`            VARCHAR(64)   NULL,
  `CUSTODY_USER_CODE`       VARCHAR(64)   NULL,
  `BEGINNING_INTERNAL_CASH` DECIMAL(18,4) NULL,
  `TOTAL_INVESTMENT`        DECIMAL(18,4) NULL,
  `TIMESTAMP`               DATETIME      NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fcm_account_ts` (`ACCOUNT_CODE`, `TIMESTAMP`),
  KEY `idx_fcm_custody_ts` (`CUSTODY_USER_CODE`, `TIMESTAMP`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetCashPosition.js
-- GetCashTIPSONS takes the last row with no ORDER BY; the id keeps insertion order deterministic.
CREATE TABLE IF NOT EXISTS `frontend_cash` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `ACCOUNT_CODE` VARCHAR(64)   NULL,
  `REMARKS`      VARCHAR(255)  NULL,
  `BALANCE`      DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fc_account_code` (`ACCOUNT_CODE`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetCashPosition.js, Pay/controller/{Payout,PayIn}.js, FundsManagement/services/{FundsHistory,GetFundsRequest,ConfirmFundsRequest}.js
-- request_id is never inserted and is looked up as a single row -> AUTO_INCREMENT PK.
CREATE TABLE IF NOT EXISTS `frontend_payinout` (
  `request_id`      BIGINT        NOT NULL AUTO_INCREMENT,
  `input_timestamp` DATETIME      NULL,
  `pan`             VARCHAR(16)   NULL,
  `client_id`       VARCHAR(64)   NULL,
  `account_code`    VARCHAR(64)   NULL,
  `request_type`    VARCHAR(32)   NULL,
  `account_number`  VARCHAR(64)   NULL,
  `amount`          DECIMAL(18,4) NULL,
  `UTR_number`      VARCHAR(64)   NULL,
  `status`          VARCHAR(32)   NULL,
  PRIMARY KEY (`request_id`),
  KEY `idx_fpio_account_ts` (`account_code`, `input_timestamp`),
  KEY `idx_fpio_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetIndices.js, Common/index.js, Backoffice/controller/OnboardClient.js
-- Two writers disagree: Common/index.js INSERTs positionally VALUES(account_code, index, order) (3 columns),
-- OnboardClient INSERTs (pan,`index`,orderno). `pan` and the surrogate id are INVISIBLE so both statements work.
CREATE TABLE IF NOT EXISTS `frontend_user_indices` (
  `id`           BIGINT      NOT NULL AUTO_INCREMENT INVISIBLE,
  `account_code` VARCHAR(64) NULL,
  `index`        VARCHAR(64) NULL,
  `orderno`      INT         NULL,
  `pan`          VARCHAR(16) NULL INVISIBLE,
  PRIMARY KEY (`id`),
  KEY `idx_fui_account_code` (`account_code`),
  KEY `idx_fui_pan_index` (`pan`, `index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: ClientInfo/GetUserNotifications.js
CREATE TABLE IF NOT EXISTS `backoffice_email_data` (
  `id`           BIGINT       NOT NULL AUTO_INCREMENT,
  `subject`      VARCHAR(512) NULL,
  `body`         LONGTEXT     NULL,
  `attachments`  TEXT         NULL,
  `receivedTime` DATETIME     NULL,
  `toAddress`    TEXT         NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bed_received` (`receivedTime`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Bonds
-- -----------------------------------------------------------------------------

-- inferred from: AdminManagement/services/{GetBondsBrokerData,UpdateBondsBrokerData,GetOfferDetail}.js, AccessManagement/controller/BrokerLoginController.js
-- password is compared in plain text by the code.
CREATE TABLE IF NOT EXISTS `bonds_broker_config` (
  `broker_id`   VARCHAR(64)  NOT NULL,
  `broker_name` VARCHAR(255) NULL,
  `mobile`      VARCHAR(20)  NULL,
  `email`       VARCHAR(255) NULL,
  `password`    VARCHAR(255) NULL,
  `status`      VARCHAR(32)  NULL,
  PRIMARY KEY (`broker_id`),
  KEY `idx_bbc_broker_name` (`broker_name`),
  KEY `idx_bbc_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/{PlaceOffer,GetOfferDetail}.js
CREATE TABLE IF NOT EXISTS `bonds_offerbook` (
  `transaction_ref_number` VARCHAR(64)   NOT NULL,
  `offer_id`               VARCHAR(64)   NOT NULL,
  `offer_date`             DATETIME      NULL,
  `broker_name`            VARCHAR(255)  NULL,
  `offer_price`            DECIMAL(18,4) NULL,
  `offer_yield`            DECIMAL(18,4) NULL,
  `status`                 VARCHAR(32)   NULL,
  PRIMARY KEY (`transaction_ref_number`, `offer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/PlaceOffer.js
-- Only an UPDATE survives; the writer of this table was not recovered.
CREATE TABLE IF NOT EXISTS `bonds_orderbook` (
  `id`                     BIGINT      NOT NULL AUTO_INCREMENT,
  `transaction_ref_number` VARCHAR(64) NULL,
  `status`                 VARCHAR(32) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bob_txn_ref` (`transaction_ref_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Mutual funds
-- -----------------------------------------------------------------------------

-- inferred from: MFManagement/services/{AddMfOrderbook,GenerateOrder_Ref_Id,GetFirstTransactionDate,GetMfOrderbook,GetTransactionData,UpdateMfOrderbook}.js, NSEAccount/services/{InsertUtrNumber,insertOrderBook,insertOrderBookSell}.js, AdminManagement/services/{InsertMFRecord,CancelMFOrdersManagements,UpdateValuesOrdersManagementMF}.js
CREATE TABLE IF NOT EXISTS `mf_orderbook` (
  `id`                     BIGINT        NOT NULL AUTO_INCREMENT,
  `account_code`           VARCHAR(64)   NULL,
  `input_date`             DATETIME      NULL,
  `isin`                   VARCHAR(64)   NULL,
  `scheme_code`            VARCHAR(64)   NULL,
  `unique_code`            VARCHAR(64)   NULL,
  `folio_no`               VARCHAR(64)   NULL,
  `type`                   VARCHAR(32)   NULL,
  `tran_type`              VARCHAR(32)   NULL,
  `amount`                 DECIMAL(18,4) NULL,
  `units`                  DECIMAL(18,4) NULL,
  `tran_nav`               DECIMAL(18,4) NULL,
  `transaction_ref_number` VARCHAR(64)   NULL,
  `internal_order_id`      VARCHAR(64)   NULL,
  `status`                 VARCHAR(32)   NULL,
  `remarks`                VARCHAR(255)  NULL,
  `transaction_date`       DATETIME      NULL,
  `payment_type`           VARCHAR(32)   NULL,
  `payment_link`           TEXT          NULL,
  `utr_number`             VARCHAR(64)   NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mfo_account_date` (`account_code`, `input_date`),
  KEY `idx_mfo_account_isin_ref` (`account_code`, `isin`, `transaction_ref_number`),
  KEY `idx_mfo_internal_order_id` (`internal_order_id`),
  KEY `idx_mfo_txn_ref` (`transaction_ref_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/GenerateOrder_Ref_Id.js, NSEAccount/services/InsertOrderBookSip.js
-- The SIP writer and readers were not recovered; only these two columns are proven.
CREATE TABLE IF NOT EXISTS `mf_orderbooksip` (
  `id`                      BIGINT      NOT NULL AUTO_INCREMENT,
  `internal_order_id`       VARCHAR(64) NULL,
  `cease_internal_order_id` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mfs_internal_order_id` (`internal_order_id`),
  KEY `idx_mfs_cease_internal_order_id` (`cease_internal_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/{InsertWatchlist,GetWatchlist,DeleteWatchlist}.js
-- InsertWatchlist counts the full tuple before inserting (insert-if-absent).
CREATE TABLE IF NOT EXISTS `frontend_mf_watchlist` (
  `id`           BIGINT      NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(64) NULL,
  `isin`         VARCHAR(64) NULL,
  `scheme_code`  VARCHAR(64) NULL,
  `unique_code`  VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_fmw_tuple` (`account_code`, `isin`, `scheme_code`, `unique_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/{GetIsin,SearchMF,GetCategory,GetPurchaseAmountOFScheme,GetTransactionData}.js
-- One ISIN maps to several rows (normal and L1 scheme codes).
CREATE TABLE IF NOT EXISTS `mf_master_product` (
  `id`                             BIGINT        NOT NULL AUTO_INCREMENT,
  `ISIN`                           VARCHAR(64)   NULL,
  `SCHEME_CODE`                    VARCHAR(64)   NULL,
  `UNIQUE_SR_NO`                   VARCHAR(64)   NULL,
  `SCHEME_TYPE`                    VARCHAR(64)   NULL,
  `PLAN_TYPE`                      VARCHAR(64)   NULL,
  `SCHEME_NAME`                    VARCHAR(255)  NULL,
  `PURCHASE_ALLOWED`               VARCHAR(32)   NULL,
  `REDEMPTION_ALLOWED`             VARCHAR(32)   NULL,
  `NEW_PURCHASE_MIN_AMOUNT`        DECIMAL(18,4) NULL,
  `ADDITIONAL_PURCHASE_MAX_AMOUNT` DECIMAL(18,4) NULL,
  `ADDITIONAL_PURCHASE_MIN_AMOUNT` DECIMAL(18,4) NULL,
  `PURCHASE_AMOUNT_MULTIPLIER`     DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mfp_isin_scheme_sr` (`ISIN`, `SCHEME_CODE`, `UNIQUE_SR_NO`),
  KEY `idx_mfp_scheme_code` (`SCHEME_CODE`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/{GetSchemeCodeByISIN,GetCategory}.js
-- category looks like 'Equity Scheme (Large Cap Fund)'.
CREATE TABLE IF NOT EXISTS `mf_master_schemecategory` (
  `id`       BIGINT       NOT NULL AUTO_INCREMENT,
  `ISIN`     VARCHAR(64)  NULL,
  `category` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mfsc_isin` (`ISIN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/GetBenchmarkList.js
-- Only SELECT * survives (GetBenchmarkData.js is lost); real columns unknown.
CREATE TABLE IF NOT EXISTS `mf_master_benchmark_list` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/GetNav.js
-- percentage_change is stored as a fraction (code multiplies by 100).
CREATE TABLE IF NOT EXISTS `mf_master_nav_price` (
  `id`                BIGINT        NOT NULL AUTO_INCREMENT,
  `isin`              VARCHAR(64)   NULL,
  `price`             DECIMAL(18,4) NULL,
  `percentage_change` DECIMAL(18,6) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mfnp_isin` (`isin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: MFManagement/services/navFetcher.js
-- One wide table per year (mf_master_nav_2015 .. current year), one DECIMAL column per date named `DD-MM-YYYY`.
-- navFetcher.js has no caller in the recovered code, so no year table is created here. Template:
-- CREATE TABLE IF NOT EXISTS `mf_master_nav_2026` (
--   `id`                    BIGINT      NOT NULL AUTO_INCREMENT,
--   `ISIN_Div_Payout`       VARCHAR(64) NULL,
--   `ISIN_Div_Reinvestment` VARCHAR(64) NULL,
--   `01-01-2026`            DECIMAL(18,4) NULL,   -- ...one per trading date
--   PRIMARY KEY (`id`)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_gender` (
  `code`        VARCHAR(64)  NOT NULL,
  `description` VARCHAR(255) NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_state` (
  `state_code` VARCHAR(64)  NOT NULL,
  `state_name` VARCHAR(255) NULL,
  PRIMARY KEY (`state_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_country` (
  `code`         VARCHAR(64)  NOT NULL,
  `country_name` VARCHAR(255) NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_nominationrelation` (
  `code`       VARCHAR(64)  NOT NULL,
  `value`      VARCHAR(255) NULL,
  `applicable` VARCHAR(255) NULL,
  PRIMARY KEY (`code`),
  KEY `idx_mfsn_applicable` (`applicable`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_occupation` (
  `code`       VARCHAR(64)  NOT NULL,
  `occupation` VARCHAR(255) NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: UCCRegistration/controller/GetOptionsForDropdown.js
CREATE TABLE IF NOT EXISTS `mf_master_static_mobileemaildeclarationflag` (
  `code`    VARCHAR(64)  NOT NULL,
  `details` VARCHAR(255) NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Portfolios, schemes, family portfolios, reports
-- -----------------------------------------------------------------------------

-- inferred from: AdminManagement/services/{AddScheme,GetScheme}.js, Backoffice/services/Customer.js, Portfolios/controller/{GetAllCustomers,GetMACustomers}.js
CREATE TABLE IF NOT EXISTS `scheme_portfolios` (
  `scheme_id`     VARCHAR(64)  NOT NULL,
  `scheme_owner`  VARCHAR(64)  NULL,
  `scheme_name`   VARCHAR(255) NULL,
  `scheme_status` VARCHAR(32)  NULL,
  PRIMARY KEY (`scheme_id`),
  KEY `idx_sp_owner` (`scheme_owner`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/AddCustomerScheme.js, Backoffice/services/Customer.js, Portfolios/controller/{GetAllCustomers,GetMACustomers}.js
-- Delete-then-insert by scheme_customer: one scheme per customer.
CREATE TABLE IF NOT EXISTS `customer_scheme_portfolios` (
  `id`                     BIGINT      NOT NULL AUTO_INCREMENT,
  `scheme_id`              VARCHAR(64) NULL,
  `scheme_customer`        VARCHAR(64) NULL,
  `scheme_customer_status` VARCHAR(32) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_csp_customer` (`scheme_customer`),
  KEY `idx_csp_scheme_id` (`scheme_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: FamilyPortfolio/controller/{AddFamilyPortfolio,UpdateFamilyPortfolio,UpdateFamilyPortfolioSelfAccount,DeletePortfolio,GetFamilyPortfolioCustomers,SendCustomerOTP}.js, ReportsManagement/controller/{FactSheetReport,GetReportHistory,GetReportSchedule}.js
-- Positional INSERT with exactly 5 values in this order.
CREATE TABLE IF NOT EXISTS `family_portfolios` (
  `portfolio_id`     VARCHAR(64)  NOT NULL,
  `portfolio_owner`  VARCHAR(64)  NULL,
  `portfolio_name`   VARCHAR(255) NULL,
  `portfolio_status` VARCHAR(32)  NULL,
  `include_self`     TINYINT(1)   NULL,
  PRIMARY KEY (`portfolio_id`),
  KEY `idx_fp_owner` (`portfolio_owner`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: FamilyPortfolio/controller/{AddCustomerToPortfolio,DeleteCustomerFromPortfolio,DeletePortfolio,GetFamilyPortfolioCustomers,SendCustomerOTP}.js, ReportsManagement/controller/FactSheetReport.js
-- Soft delete; re-adding inserts a new row, so (portfolio_id, portfolio_customer) must NOT be unique.
CREATE TABLE IF NOT EXISTS `customer_family_portfolios` (
  `id`                        BIGINT      NOT NULL AUTO_INCREMENT,
  `portfolio_id`              VARCHAR(64) NULL,
  `portfolio_customer`        VARCHAR(64) NULL,
  `portfolio_customer_status` VARCHAR(32) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cfp_portfolio` (`portfolio_id`),
  KEY `idx_cfp_customer` (`portfolio_customer`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/services/InsertReportSchedule.js, ReportsManagement/controller/{CreateReportSchedule,DeleteReportSchedule,GetReportSchedule,GetReportHistory}.js, CronManagement/controller/ReportsCron.js
-- report_id = moment().valueOf() (epoch ms) in InsertReportSchedule.
CREATE TABLE IF NOT EXISTS `report_schedule` (
  `report_id`        VARCHAR(64) NOT NULL,
  `report_owner`     VARCHAR(64) NULL,
  `report_target`    VARCHAR(32) NULL,
  `portfolio_id`     VARCHAR(64) NULL,
  `account_code`     VARCHAR(64) NULL,
  `report_type`      VARCHAR(32) NULL,
  `report_frequency` VARCHAR(32) NULL,
  `report_date`      DATE        NULL,
  `report_status`    VARCHAR(32) NULL,
  PRIMARY KEY (`report_id`),
  KEY `idx_rs_owner` (`report_owner`),
  KEY `idx_rs_status_date` (`report_status`, `report_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: CronManagement/controller/ReportsCron.js, ReportsManagement/controller/GetReportHistory.js
-- The cron skips a schedule that already has a row for (report_id, report_date).
CREATE TABLE IF NOT EXISTS `report_history` (
  `id`          BIGINT      NOT NULL AUTO_INCREMENT,
  `report_id`   VARCHAR(64) NULL,
  `report_date` DATE        NULL,
  `report_url`  TEXT        NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rh_report_date` (`report_id`, `report_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- SmallCase / strategies / rebalance
-- -----------------------------------------------------------------------------

-- inferred from: SmallCase/controller/{UpdateSmallCase,CheckStrategy,FetchSmallCase,SmallCasePortfolios,StrategyPortfolio,DeleteStrategy,SmallCaseExecution,SmallCaseSIP,Activated}.js
-- smallcase_id = moment().unix(); (account_code, pName) is checked before insert (IsExists).
CREATE TABLE IF NOT EXISTS `smallCase_portfolios_details` (
  `smallcase_id`          VARCHAR(64)   NOT NULL,
  `account_code`          VARCHAR(64)   NULL,
  `createdDate`           DATE          NULL,
  `updatedDate`           DATE          NULL,
  `pName`                 VARCHAR(255)  NULL,
  `objective`             TEXT          NULL,
  `methodology`           TEXT          NULL,
  `benchmark`             VARCHAR(64)   NULL,
  `rebalancing_frequency` VARCHAR(32)   NULL,
  `price`                 DECIMAL(18,4) NULL,
  `annReturns`            DECIMAL(18,4) NULL,
  `annRisk`               DECIMAL(18,4) NULL,
  `sharpeRatio`           DECIMAL(18,4) NULL,
  PRIMARY KEY (`smallcase_id`),
  UNIQUE KEY `uq_scpd_account_pname` (`account_code`, `pName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/{UpdateSmallCase,CheckStrategy,SmallCasePortfolios,DeleteStrategy}.js, Rebalance/controller/{FetchStrategyStock,FindMinCash,RebalanceAlgorithm}.js
-- Several rows per smallcase_id, one per stock plus a CASH row; replaced as a set.
CREATE TABLE IF NOT EXISTS `smallCase_portfolios` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `smallcase_id` VARCHAR(64)   NULL,
  `isin`         VARCHAR(64)   NULL,
  `stockCode`    VARCHAR(64)   NULL,
  `stockWeight`  DECIMAL(18,4) NULL,
  `noofStocks`   INT           NULL,
  `lastUpdateDt` DATE          NULL,
  PRIMARY KEY (`id`),
  KEY `idx_scp_smallcase_id` (`smallcase_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/{UpdateSmallCase,SmallCasePortfolios,BackTest}.js
CREATE TABLE IF NOT EXISTS `smallCase_initial_portfolios` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `smallcase_id` VARCHAR(64)   NULL,
  `isin`         VARCHAR(64)   NULL,
  `stockCode`    VARCHAR(64)   NULL,
  `stockWeight`  DECIMAL(18,4) NULL,
  `lastUpdateDt` DATE          NULL,
  `dateCreated`  DATE          NULL,
  PRIMARY KEY (`id`),
  KEY `idx_scip_smallcase_id` (`smallcase_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/{FetchSmallCase,CheckStrategy,UpdateSmallCase}.js
CREATE TABLE IF NOT EXISTS `smallCase_backtest_results` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `smallcase_id` VARCHAR(64)   NULL,
  `Date`         DATE          NULL,
  `indexValue`   DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_scbr_smallcase_date` (`smallcase_id`, `Date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/SmallCasePortfolios.js
-- Read only; the writer was not recovered.
CREATE TABLE IF NOT EXISTS `smallCase_daily_valuation` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `smallcase_id` VARCHAR(64)   NULL,
  `cashValue`    DECIMAL(18,4) NULL,
  `stockValue`   DECIMAL(18,4) NULL,
  `Date`         DATE          NULL,
  PRIMARY KEY (`id`),
  KEY `idx_scdv_smallcase_date` (`smallcase_id`, `Date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Rebalance/controller/{ApplySmallcaseConfig,Activated,Holiday}.js, SmallCase/controller/SmallCaseSIP.js
-- ApplySmallcaseConfig INSERTs positionally with 10 values in this order, so the surrogate id is INVISIBLE.
-- purchase_date (7th) is named from the JS variable only.
CREATE TABLE IF NOT EXISTS `smallCase_orders` (
  `id`                    BIGINT        NOT NULL AUTO_INCREMENT INVISIBLE,
  `smallcase_id`          VARCHAR(64)   NULL,
  `pan`                   VARCHAR(16)   NULL,
  `client_id`             VARCHAR(64)   NULL,
  `portfolio_name`        VARCHAR(255)  NULL,
  `rebalancing_frequency` VARCHAR(32)   NULL,
  `amount`                DECIMAL(18,4) NULL,
  `purchase_date`         DATE          NULL,
  `last_rebalance_date`   DATE          NULL,
  `next_rebalance_date`   DATE          NULL,
  `status`                VARCHAR(32)   NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sco_smallcase_pan` (`smallcase_id`, `pan`),
  KEY `idx_sco_client_id` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Rebalance/controller/Holiday.js, SmallCase/controller/SmallCaseExecution.js
CREATE TABLE IF NOT EXISTS `smallCase_executions` (
  `id`             BIGINT       NOT NULL AUTO_INCREMENT,
  `smallcase_id`   VARCHAR(64)  NULL,
  `pan`            VARCHAR(16)  NULL,
  `client_id`      VARCHAR(64)  NULL,
  `portfolio_name` VARCHAR(255) NULL,
  `user_order_id`  VARCHAR(64)  NULL,
  `execution_date` DATE         NULL,
  `status`         VARCHAR(32)  NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sce_smallcase_pan` (`smallcase_id`, `pan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/Activated.js, Purchase/controller/PurchaseSmallcase.js
CREATE TABLE IF NOT EXISTS `smallCase_activated` (
  `id`                BIGINT       NOT NULL AUTO_INCREMENT,
  `smallcase_id`      VARCHAR(64)  NULL,
  `pan`               VARCHAR(16)  NULL,
  `owner`             VARCHAR(64)  NULL,
  `expiry_date`       DATE         NULL,
  `payment_id`        VARCHAR(64)  NULL,
  `order_id`          VARCHAR(64)  NULL,
  `payment_signature` VARCHAR(255) NULL,
  `timestamp`         DATETIME     NULL,
  `pName`             VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sca_smallcase_pan` (`smallcase_id`, `pan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Market / reference data (loaded by external feeds, not by this API)
-- -----------------------------------------------------------------------------

-- inferred from: AdminManagement/services/{DeleteStock,GetIndustry,GetStock,InsertOrUpdateStock,StockUploadFile}.js, SmallCase/controller/FetchSmallCase.js
-- GetStock UNIONs a 5-column SELECT with SELECT * FROM this table: exactly these 5 columns, this order, no extra column.
CREATE TABLE IF NOT EXISTS `NSE_500_stockList` (
  `Company Name` VARCHAR(255) NULL,
  `Industry`     VARCHAR(255) NULL,
  `Symbol`       VARCHAR(64)  NOT NULL,
  `Series`       VARCHAR(32)  NULL,
  `ISIN Code`    VARCHAR(64)  NULL,
  PRIMARY KEY (`Symbol`),
  KEY `idx_nse500_isin` (`ISIN Code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SmallCase/controller/FetchSmallCase.js
-- market_cap is compared with 200000000000, so it needs a wide precision.
CREATE TABLE IF NOT EXISTS `fundamental_data_screener_market` (
  `id`            BIGINT        NOT NULL AUTO_INCREMENT,
  `isin`          VARCHAR(64)   NULL,
  `market_cap`    DECIMAL(24,4) NULL,
  `current_price` DECIMAL(18,4) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fdsm_isin` (`isin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/{GetNSEFromISIN,GetRICFromISIN}.js
CREATE TABLE IF NOT EXISTS `stock_list_master_reuters_screener` (
  `id`       BIGINT      NOT NULL AUTO_INCREMENT,
  `ISIN`     VARCHAR(12) NULL,
  `nse_code` VARCHAR(64) NULL,
  `ric_code` VARCHAR(64) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_slmrs_isin` (`ISIN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/index.js
CREATE TABLE IF NOT EXISTS `stock_list_master_reuters_screener_original` (
  `id`               BIGINT       NOT NULL AUTO_INCREMENT,
  `ISIN`             VARCHAR(12)  NULL,
  `nse_code`         VARCHAR(64)  NULL,
  `ric_code`         VARCHAR(64)  NULL,
  `bse_code`         VARCHAR(64)  NULL,
  `name`             VARCHAR(255) NULL,
  `reuters_industry` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_slmrso_isin` (`ISIN`),
  KEY `idx_slmrso_nse_code` (`nse_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/index.js, Orders/controller/GetStockFromSymbol.js (commented-out query)
CREATE TABLE IF NOT EXISTS `master_security_list_NSE` (
  `id`             BIGINT       NOT NULL AUTO_INCREMENT,
  `symbol`         VARCHAR(64)  NULL,
  `company`        VARCHAR(255) NULL,
  `code`           VARCHAR(64)  NULL,
  `exchange`       VARCHAR(16)  NULL,
  `trading_symbol` VARCHAR(64)  NULL,
  `exchange_code`  VARCHAR(16)  NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mslnse_symbol` (`symbol`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/index.js, Orders/controller/GetStockFromSymbol.js (commented-out query, source of `exchange`)
-- UNIONed with master_security_list_NSE on (code, exchange_code).
CREATE TABLE IF NOT EXISTS `master_security_list_BSE` (
  `id`            BIGINT      NOT NULL AUTO_INCREMENT,
  `symbol`        VARCHAR(64) NULL,
  `code`          VARCHAR(64) NULL,
  `exchange`      VARCHAR(16) NULL,
  `exchange_code` VARCHAR(16) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mslbse_symbol` (`symbol`),
  KEY `idx_mslbse_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Common/index.js, IndexChartData/index.js, StockChartData/IndexQuery.js
CREATE TABLE IF NOT EXISTS `IndexData_NSE_BSE` (
  `id`     BIGINT        NOT NULL AUTO_INCREMENT,
  `Symbol` VARCHAR(64)   NULL,
  `Date`   DATE          NULL,
  `Open`   DECIMAL(18,4) NULL,
  `High`   DECIMAL(18,4) NULL,
  `Low`    DECIMAL(18,4) NULL,
  `Close`  DECIMAL(18,4) NULL,
  `Volume` BIGINT        NULL,
  PRIMARY KEY (`id`),
  KEY `idx_idx_symbol_date` (`Symbol`, `Date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: IndexChartData/index.js, StockChartData/IndexQuery.js
CREATE TABLE IF NOT EXISTS `IndexData_NSE_BSE_Minute` (
  `id`        BIGINT        NOT NULL AUTO_INCREMENT,
  `Symbol`    VARCHAR(64)   NULL,
  `TIMESTAMP` DATETIME      NULL,
  `OPEN`      DECIMAL(18,4) NULL,
  `HIGH`      DECIMAL(18,4) NULL,
  `LOW`       DECIMAL(18,4) NULL,
  `CLOSE`     DECIMAL(18,4) NULL,
  `VOLUME`    BIGINT        NULL,
  PRIMARY KEY (`id`),
  KEY `idx_idxm_symbol_ts` (`Symbol`, `TIMESTAMP`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Portfolios/controller/{FetchCurrentPrice,GetCapitalGains}.js
-- Queried as `${exchange}_bhav_latest`; ISIN comes only from commented-out code.
CREATE TABLE IF NOT EXISTS `nse_bhav_latest` (
  `id`        BIGINT        NOT NULL AUTO_INCREMENT,
  `SYMBOL`    VARCHAR(64)   NULL,
  `SERIES`    VARCHAR(32)   NULL,
  `TIMESTAMP` DATE          NULL,
  `CLOSE`     DECIMAL(18,4) NULL,
  `ISIN`      VARCHAR(64)   NULL,
  PRIMARY KEY (`id`),
  KEY `idx_nbl_symbol_ts` (`SYMBOL`, `TIMESTAMP`),
  KEY `idx_nbl_isin` (`ISIN`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Portfolios/controller/{FetchCurrentPrice,GetCapitalGains}.js
CREATE TABLE IF NOT EXISTS `bse_bhav_latest` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `SC_CODE`      VARCHAR(64)   NULL,
  `TRADING_DATE` DATE          NULL,
  `CLOSE`        DECIMAL(18,4) NULL,
  `ISIN_CODE`    VARCHAR(64)   NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bbl_sc_code_date` (`SC_CODE`, `TRADING_DATE`),
  KEY `idx_bbl_isin` (`ISIN_CODE`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Rebalance/controller/{FindDate,Holiday}.js
CREATE TABLE IF NOT EXISTS `master_exchange_holiday_list` (
  `id`   BIGINT NOT NULL AUTO_INCREMENT,
  `Date` DATE   NULL,
  PRIMARY KEY (`id`),
  KEY `idx_mehl_date` (`Date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------------------------
-- Watchlist, research, tasks, support
-- -----------------------------------------------------------------------------

-- inferred from: WatchList/watchlist.js
-- Replaced per account (delete then bulk insert); position = 1..n.
CREATE TABLE IF NOT EXISTS `frontend_watchlist` (
  `id`           BIGINT      NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(64) NULL,
  `stockCode`    VARCHAR(64) NULL,
  `position`     INT         NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fw_account_position` (`account_code`, `position`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: Research/Research.js
-- Read with SELECT *; more columns probably existed.
CREATE TABLE IF NOT EXISTS `research_section` (
  `id`             BIGINT      NOT NULL AUTO_INCREMENT,
  `classification` VARCHAR(64) NULL,
  `relatedStocks`  TEXT        NULL,
  `publishedDate`  DATETIME    NULL,
  `downloads`      INT         NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_rsec_class_date` (`classification`, `publishedDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: TaskManagement/controller/{AddNewTasks,DeleteTask,UpdateTaskComplete}.js, TaskManagement/index.js
-- Positional INSERT with 6 values in this order; columns 2-5 are named from JS variables only.
CREATE TABLE IF NOT EXISTS `frontend_user_tasks` (
  `task_id`          VARCHAR(64) NOT NULL,
  `account_code`     VARCHAR(64) NULL,
  `task_description` TEXT        NULL,
  `task_date`        DATE        NULL,
  `task_due_date`    DATE        NULL,
  `task_status`      VARCHAR(32) NULL,
  PRIMARY KEY (`task_id`),
  KEY `idx_fut_account_code` (`account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: AdminManagement/controller/TicketsManagement.js
-- Most ticket SQL was lost; only ticket_id and status are proven.
CREATE TABLE IF NOT EXISTS `tickets` (
  `ticket_id` VARCHAR(64) NOT NULL,
  `status`    VARCHAR(32) NULL,
  PRIMARY KEY (`ticket_id`),
  KEY `idx_t_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- inferred from: SupportTickets/controller/GetTickets.js
CREATE TABLE IF NOT EXISTS `ticket_questions` (
  `id`    BIGINT       NOT NULL AUTO_INCREMENT,
  `topic` VARCHAR(255) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- Private Angel One integration (database/migrations/2026-12-19-broker-orders.sql)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `broker_orders` (
  `id`                  CHAR(16)      NOT NULL,          -- internal reference, also sent as the broker ordertag
  `account_code`        VARCHAR(64)   NOT NULL,          -- ArthVault owner account
  `broker`              VARCHAR(32)   NOT NULL,
  `broker_account`      VARCHAR(32)   NOT NULL,          -- masked broker client code only
  `exchange`            VARCHAR(8)    NOT NULL,
  `symbol`              VARCHAR(40)   NOT NULL,
  `broker_symbol`       VARCHAR(48)   NOT NULL,
  `instrument_token`    VARCHAR(32)   NOT NULL,
  `side`                VARCHAR(4)    NOT NULL,
  `quantity`            INT           NOT NULL,
  `limit_price`         VARCHAR(16)   NOT NULL,          -- exact string sent to the broker
  `product`             VARCHAR(16)   NOT NULL,
  `order_type`          VARCHAR(16)   NOT NULL,
  `state`               VARCHAR(24)   NOT NULL,
  `review_hash`         CHAR(64)      NOT NULL,
  `review_expires_at`   DATETIME(3)   NOT NULL,
  `reference_price`     DECIMAL(14,2) NULL,
  `estimated_charges`   DECIMAL(14,2) NULL,
  `broker_order_id`     VARCHAR(64)   NULL,
  `broker_unique_id`    VARCHAR(64)   NULL,
  `broker_status`       VARCHAR(64)   NULL,
  `broker_message`      VARCHAR(255)  NULL,
  `filled_quantity`     INT           NULL,
  `average_price`       DECIMAL(14,2) NULL,
  `submitted_at`        DATETIME(3)   NULL,
  `last_checked_at`     DATETIME(3)   NULL,
  `acknowledged_at`     DATETIME(3)   NULL,
  `created_at`          DATETIME(3)   NOT NULL,
  `updated_at`          DATETIME(3)   NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_broker_orders_broker_id` (`broker`, `broker_order_id`),
  KEY `idx_broker_orders_account` (`account_code`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `broker_order_events` (
  `id`         BIGINT       NOT NULL AUTO_INCREMENT,
  `order_id`   CHAR(16)     NOT NULL,
  `at`         DATETIME(3)  NOT NULL,
  `from_state` VARCHAR(24)  NULL,
  `to_state`   VARCHAR(24)  NOT NULL,
  `detail`     VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_broker_order_events_order` (`order_id`, `at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row. `holder` is the order id currently being submitted or awaiting reconciliation;
-- while it is set, no other order can be submitted.
CREATE TABLE IF NOT EXISTS `broker_submit_lock` (
  `id`       TINYINT     NOT NULL,
  `holder`   CHAR(16)    NULL,
  `taken_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO `broker_submit_lock` (`id`, `holder`) VALUES (1, NULL);
