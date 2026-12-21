-- Removes the sample family member DEMO0002 and every family link or invite that points to it.
START TRANSACTION;
DELETE FROM customer_family_portfolios WHERE portfolio_customer = 'DEMO0002';
DELETE FROM family_invites WHERE member_account = 'DEMO0002';
DELETE FROM managed_holdings WHERE account_code = 'DEMO0002';
DELETE FROM swiftfolios_accounts WHERE account_code = 'DEMO0002';
COMMIT;
