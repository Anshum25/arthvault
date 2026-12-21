-- Removes the sample support tickets added by demo-support-tickets.sql (IDs starting with TKDEMO).
DELETE FROM ticket_attachments WHERE ticket_id LIKE 'TKDEMO%';
DELETE FROM ticket_messages WHERE ticket_id LIKE 'TKDEMO%';
DELETE FROM tickets WHERE ticket_id LIKE 'TKDEMO%';
