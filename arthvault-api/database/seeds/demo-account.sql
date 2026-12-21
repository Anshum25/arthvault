-- Sample data for the local DEMO account (account_code DEMO0001, customer ID DEMO1001).
-- Development only. Safe to re-run: it first deletes DEMO0001's rows in the tables below,
-- then inserts the sample set. It touches no other account.
-- Remove with database/seeds/demo-account-remove.sql.
--
-- Not included on purpose: closing prices (nse_bhav_latest). That table is shared by every
-- account and the dashboard shows its rows as NSE closes, so made-up prices there would pass
-- for real market data. Import a real NSE bhavcopy to value the holdings.
-- The sample buy prices sit a few percent either side of the NSE closes for 18 Dec 2026, so the
-- holdings show a mix of small gains and losses after `npm run import:bhavcopy`.
--
-- Usage: mysql -u <user> -p arthvault_dev < database/seeds/demo-account.sql

START TRANSACTION;

DELETE FROM managed_holdings   WHERE account_code = 'DEMO0001';
DELETE FROM frontend_cash      WHERE ACCOUNT_CODE = 'DEMO0001';
DELETE FROM order_book         WHERE accountCode  = 'DEMO0001';
DELETE FROM mf_orderbook       WHERE account_code = 'DEMO0001';
DELETE FROM frontend_payinout  WHERE account_code = 'DEMO0001';
DELETE FROM frontend_watchlist WHERE account_code = 'DEMO0001';

-- Holdings: quantity and average cost per share (sample values).
INSERT INTO managed_holdings (account_code, symbol, quantity, price) VALUES
  ('DEMO0001', 'RELIANCE',   40, 1198.40),
  ('DEMO0001', 'TCS',        12, 2612.00),
  ('DEMO0001', 'HDFCBANK',   30,  842.30),
  ('DEMO0001', 'INFY',       25, 1061.75),
  ('DEMO0001', 'ITC',       150,  318.60),
  ('DEMO0001', 'SBIN',       60, 1019.50),
  ('DEMO0001', 'BHARTIARTL', 20, 1938.00),
  ('DEMO0001', 'ASIANPAINT', 10, 2604.20);

-- Cash ledger: the dashboard shows the latest row's balance.
INSERT INTO frontend_cash (ACCOUNT_CODE, REMARKS, BALANCE) VALUES
  ('DEMO0001', 'Sample data: funds added', 360000.0000),
  ('DEMO0001', 'Sample data: balance after trades', 55792.3700);

-- Stock orders: the buys behind the holdings, a completed WIPRO buy-and-sell (so the capital
-- gains report has a sale to show), one rejected and one open order.
INSERT INTO order_book
  (userOrderID, accountCode, ClientID, portfolioName, `Date`, TradeDate, stockCode, stockName,
   Quantity, Side, orderMode, orderType, order_type, limitPrice, trxnPrice, grossValue, Brokerage, STT, Status)
VALUES
  ('DEMO-SO-001', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-03 10:12:00', '2026-11-03', 'RELIANCE',   'Reliance Industries',  40, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '1199.00', '1198.40', '47936.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-002', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-05 11:40:00', '2026-11-05', 'TCS',        'Tata Consultancy Services', 12, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '2612.00', '2612.00', '31344.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-003', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-12 09:58:00', '2026-11-12', 'HDFCBANK',   'HDFC Bank',            30, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '843.00', '842.30', '25269.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-004', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-18 13:21:00', '2026-11-18', 'INFY',       'Infosys',              25, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '1062.00', '1061.75', '26543.75', NULL, NULL, 'Complete'),
  ('DEMO-SO-005', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-25 10:05:00', '2026-11-25', 'ITC',        'ITC',                 150, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '319.00', '318.60', '47790.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-006', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-02 14:47:00', '2026-12-02', 'SBIN',       'State Bank of India',  60, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '1020.00', '1019.50', '61170.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-007', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-09 11:15:00', '2026-12-09', 'BHARTIARTL', 'Bharti Airtel',        20, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '1938.00', '1938.00', '38760.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-008', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-15 12:30:00', '2026-12-15', 'ASIANPAINT', 'Asian Paints',         10, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '2605.00', '2604.20', '26042.00', NULL, NULL, 'Complete'),
  ('DEMO-SO-009', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-17 09:31:00', NULL,         'TMPV',       'Tata Motors Passenger Vehicles', 50, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '252.00',  NULL,      NULL, NULL, NULL,       'Rejected'),
  ('DEMO-SO-011', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-11-06 10:20:00', '2026-11-06', 'WIPRO',      'Wipro',                30, 'Buy',  'CNC', 'LIMIT', 'LIMIT', '240.00',  '240.00',  '7200.00',  NULL, NULL,      'Complete'),
  ('DEMO-SO-012', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-10 13:05:00', '2026-12-10', 'WIPRO',      'Wipro',                30, 'Sell', 'CNC', 'LIMIT', 'LIMIT', '262.00',  '262.50',  '7875.00',  '20.00', '7.88', 'Complete'),
  ('DEMO-SO-010', 'DEMO0001', 'DEMO1001', 'Sample data', '2026-12-19 15:02:00', NULL,         'LT',         'Larsen & Toubro',       5, 'Buy', 'CNC', 'LIMIT', 'LIMIT', '4290.00', NULL,      NULL, NULL, NULL,       'Open');

-- Mutual fund SIP instalments (sample scheme codes).
INSERT INTO mf_orderbook
  (account_code, input_date, isin, scheme_code, folio_no, type, tran_type, amount, units, tran_nav,
   internal_order_id, status, remarks, transaction_date, payment_type)
VALUES
  ('DEMO0001', '2026-09-05 09:00:00', NULL, 'SAMPLE-FLEXICAP-DG', 'SAMPLE-FOLIO-01', 'SIP', 'Purchase', 5000.0000, 64.1026, 78.0000, 'DEMO-MF-001', 'Allotted', 'Sample data', '2026-09-05 00:00:00', 'Mandate'),
  ('DEMO0001', '2026-10-05 09:00:00', NULL, 'SAMPLE-FLEXICAP-DG', 'SAMPLE-FOLIO-01', 'SIP', 'Purchase', 5000.0000, 62.8931, 79.5000, 'DEMO-MF-002', 'Allotted', 'Sample data', '2026-10-05 00:00:00', 'Mandate'),
  ('DEMO0001', '2026-11-05 09:00:00', NULL, 'SAMPLE-FLEXICAP-DG', 'SAMPLE-FOLIO-01', 'SIP', 'Purchase', 5000.0000, 61.7284, 81.0000, 'DEMO-MF-003', 'Allotted', 'Sample data', '2026-11-05 00:00:00', 'Mandate'),
  ('DEMO0001', '2026-12-05 09:00:00', NULL, 'SAMPLE-FLEXICAP-DG', 'SAMPLE-FOLIO-01', 'SIP', 'Purchase', 5000.0000, NULL,    NULL,    'DEMO-MF-004', 'Pending',  'Sample data', NULL,                  'Mandate');

-- Fund requests: one completed deposit, one pending withdrawal.
INSERT INTO frontend_payinout
  (input_timestamp, pan, client_id, account_code, request_type, account_number, amount, UTR_number, status)
VALUES
  ('2026-11-01 10:00:00', NULL, 'DEMO1001', 'DEMO0001', 'payin',  'SAMPLE-XXXX1234', 360000.0000, 'DEMO-UTR-0001', 'Approved'),
  ('2026-12-18 16:20:00', NULL, 'DEMO1001', 'DEMO0001', 'payout', 'SAMPLE-XXXX1234',  10000.0000, NULL,            'Pending');

-- Watchlist.
INSERT INTO frontend_watchlist (account_code, stockCode, position) VALUES
  ('DEMO0001', 'IGL', 1),
  ('DEMO0001', 'TMPV', 2),
  ('DEMO0001', 'MARUTI', 3),
  ('DEMO0001', 'LT', 4),
  ('DEMO0001', 'HINDUNILVR', 5);

COMMIT;
