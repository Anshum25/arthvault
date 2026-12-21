-- Sample support tickets for the demo account DEMO0001: one answered by support, one closed.
-- Development only. Safe to re-run; touches only tickets whose ID starts with TKDEMO.
-- Needs database/migrations/2026-12-21-support-tickets.sql. Remove with demo-support-tickets-remove.sql.

START TRANSACTION;

DELETE FROM ticket_attachments WHERE ticket_id LIKE 'TKDEMO%';
DELETE FROM ticket_messages WHERE ticket_id LIKE 'TKDEMO%';
DELETE FROM tickets WHERE ticket_id LIKE 'TKDEMO%';

INSERT INTO tickets (ticket_id, account_code, topic, subject, status, created_at, updated_at) VALUES
  ('TKDEMO0001', 'DEMO0001', 'Adding or withdrawing funds', 'Withdrawal request still pending', 'Answered', '2026-12-17 10:12:00', '2026-12-17 15:40:00'),
  ('TKDEMO0002', 'DEMO0001', 'Reports and statements', 'Need a holdings statement for my bank', 'Closed', '2026-12-08 09:30:00', '2026-12-09 11:05:00');

INSERT INTO ticket_messages (ticket_id, author, account_code, body, created_at) VALUES
  ('TKDEMO0001', 'customer', 'DEMO0001', 'I asked to withdraw money two days ago and it still shows as Pending on the Funds page. When will it reach my bank account?', '2026-12-17 10:12:00'),
  ('TKDEMO0001', 'support', NULL, 'Sample reply: withdrawals are sent to your bank on the next working day after approval. Yours is approved and should arrive by tomorrow evening. We''ll update this ticket if anything changes.', '2026-12-17 15:40:00'),
  ('TKDEMO0002', 'customer', 'DEMO0001', 'My bank wants a statement of my holdings for a loan application. Where can I download one?', '2026-12-08 09:30:00'),
  ('TKDEMO0002', 'support', NULL, 'Sample reply: open Reports, choose the Holdings tab and use Download CSV. It lists every holding with its value at the latest NSE closing price.', '2026-12-08 12:15:00'),
  ('TKDEMO0002', 'customer', 'DEMO0001', 'Found it, thanks. Closing this.', '2026-12-09 11:05:00');

COMMIT;
