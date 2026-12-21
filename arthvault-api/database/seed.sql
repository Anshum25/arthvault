-- =============================================================================
-- Arthvault API - reference seed data (INFERRED FROM CODE)
-- =============================================================================
-- Only rows whose key values appear literally in the backend code are seeded.
-- Load AFTER schema.sql. Every statement is INSERT IGNORE, so re-running is safe
-- and existing rows are never overwritten.
-- Values the code does not reveal (role_access lists, broker contact details,
-- tax rates, dropdown master data, the SUPERADMIN role code) are NOT invented
-- here; see database/README.md "Known gaps".
-- =============================================================================

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- swiftfolios_roles
-- role_access is '' (not NULL) because Common/UserRoles.js calls
-- role_access.split('|') on every row; the real access lists are unknown.
-- -----------------------------------------------------------------------------

-- evidence: AdminManagement/controller/AddSuperUser.js + services/InsertSuperUserData.js insert user_role 'SU';
--           AdminManagement/services/GetBrokerRoles.js "role_type = 'BROKER' AND role_code != 'SU'";
--           ClientInfo/index.js getStats "user_role_type === 'BROKER' && user_role === 'SU'"
INSERT IGNORE INTO `swiftfolios_roles` (`role_code`, `role_name`, `role_type`, `role_title`, `role_access`)
VALUES ('SU', NULL, 'BROKER', NULL, '');

-- evidence: Portfolios/controller/GetFundPortfolioCustomers.js "WHEN sa.user_role = 'BRC' THEN 'Broking Customer'";
--           AccessManagement/controller/{MobileOTP,ValidateCustomerOTP}.js role_type === 'CUSTOMER';
--           Common/GenerateAccountCode.js / ClientInfo/TradingAPI/GenerateAccountToken.js ('BRC1892301')
INSERT IGNORE INTO `swiftfolios_roles` (`role_code`, `role_name`, `role_type`, `role_title`, `role_access`)
VALUES ('BRC', 'Broking Customer', 'CUSTOMER', NULL, '');

-- evidence: Portfolios/controller/GetFundPortfolioCustomers.js "WHEN sa.user_role = 'MAC' THEN 'Managed Account Customer'";
--           AccessManagement/controller/{MobileOTP,ValidateCustomerOTP}.js role_type === 'CUSTOMER';
--           Orders/controller/GetManagedHoldingsDiff.js c['user_role'] == 'MAC'
INSERT IGNORE INTO `swiftfolios_roles` (`role_code`, `role_name`, `role_type`, `role_title`, `role_access`)
VALUES ('MAC', 'Managed Account Customer', 'CUSTOMER', NULL, '');

-- -----------------------------------------------------------------------------
-- broker_contact
-- Contact/system columns are left NULL: their values are not in the code.
-- -----------------------------------------------------------------------------

-- evidence: Common/GetBrokerDetails.js "WHERE broker=... AND type='BROKER'";
--           AccessManagement/controller/{MobileOTP,ValidateCustomerOTP,ValidateMobileOTP}.js broker === 'TIPSONS';
--           ClientInfo/GetCashPosition.js (GetCashTIPSONS); Orders/controller/GetManagedHoldingsDiff.js b['broker'] === 'TIPSONS'
INSERT IGNORE INTO `broker_contact` (`broker`, `type`) VALUES ('TIPSONS', 'BROKER');

-- evidence: Common/GetBrokerDetails.js "type='BROKER'"; AccessManagement/controller/ValidateMobileOTP.js broker === 'CHOICE';
--           ClientInfo/TradingAPI/ExecuteAPIRoute.js "broker_config WHERE broker='CHOICE'"
INSERT IGNORE INTO `broker_contact` (`broker`, `type`) VALUES ('CHOICE', 'BROKER');

-- evidence: FundsManagement/services/FundsRequest.js GetOrbisContact "SELECT * FROM broker_contact WHERE broker='ORBIS'"
--           (no type filter there, so type is left NULL)
INSERT IGNORE INTO `broker_contact` (`broker`, `type`) VALUES ('ORBIS', NULL);
