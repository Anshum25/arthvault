-- Sample MF watchlist for the demo account DEMO0001 (four schemes, by AMFI code).
-- Development only. Safe to re-run; replaces DEMO0001's watchlist.
-- Needs database/migrations/2026-12-21-mf-nav.sql, and NAVs imported with npm run import:amfi-nav
-- (schemes not in mf_schemes still show, marked as no longer listed).
DELETE FROM frontend_mf_watchlist WHERE account_code = 'DEMO0001';
INSERT INTO frontend_mf_watchlist (account_code, amfi_code, isin, created_at) VALUES
  ('DEMO0001', '118482', NULL, '2026-12-21 10:00:00'),
  ('DEMO0001', '120465', NULL, '2026-12-21 10:00:01'),
  ('DEMO0001', '148921', NULL, '2026-12-21 10:00:02'),
  ('DEMO0001', '100033', NULL, '2026-12-21 10:00:03');
