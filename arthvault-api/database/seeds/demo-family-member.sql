-- A second sample customer, DEMO0002, to try family portfolios with the demo account.
-- Development only. Safe to re-run; touches only DEMO0002 (and DEMO0001's family data).
-- DEMO0002 has no login. Invite it from DEMO0001's Family Portfolios page with:
--   email: demo.member@example.invalid   PAN: ZZZZZ9999Z
-- In local development (NODE_ENV=development, DEV_PRINT_OTP=true) the invite code is printed
-- to the API log as "DEVELOPMENT FAMILY INVITE CODE"; example.invalid can never receive email.
-- Needs database/migrations/2026-12-21-family-invites.sql. Remove with demo-family-member-remove.sql.

START TRANSACTION;

DELETE FROM managed_holdings WHERE account_code = 'DEMO0002';
DELETE FROM swiftfolios_accounts WHERE account_code = 'DEMO0002';

INSERT INTO swiftfolios_accounts (account_code, name, mobile, email, user_role, status, pan, super_user_code) VALUES
  ('DEMO0002', 'Demo Family Member', NULL, 'demo.member@example.invalid', 'MAC', 'Active', 'ZZZZZ9999Z', NULL);

-- Holdings (sample average costs near the 18 Dec 2026 closes). TCS and ITC overlap with DEMO0001.
INSERT INTO managed_holdings (account_code, symbol, quantity, price) VALUES
  ('DEMO0002', 'TCS',        8, 2488.00),
  ('DEMO0002', 'ITC',      200,  311.25),
  ('DEMO0002', 'MARUTI',     2, 12950.00),
  ('DEMO0002', 'HINDUNILVR', 15, 2231.40);

COMMIT;
