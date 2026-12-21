-- Removes everything database/seeds/demo-account.sql added for the DEMO0001 account
-- (and anything else stored for DEMO0001 in these tables). The login itself is kept.
-- Usage: mysql -u <user> -p arthvault_dev < database/seeds/demo-account-remove.sql

START TRANSACTION;
DELETE FROM managed_holdings   WHERE account_code = 'DEMO0001';
DELETE FROM frontend_cash      WHERE ACCOUNT_CODE = 'DEMO0001';
DELETE FROM order_book         WHERE accountCode  = 'DEMO0001';
DELETE FROM mf_orderbook       WHERE account_code = 'DEMO0001';
DELETE FROM frontend_payinout  WHERE account_code = 'DEMO0001';
DELETE FROM frontend_watchlist WHERE account_code = 'DEMO0001';
COMMIT;
