-- Support tickets (rebuilt Raise Ticket page).
-- The original ticket SQL was lost; schema.sql only proves tickets(ticket_id, status). This adds the
-- owner, topic, subject and timestamps, plus messages and attachments, and fills the topic list.
-- Attachment files are stored outside the repo (see TICKET_FILES_DIR in database/README.md); only
-- their metadata is here.
-- Usage: mariadb -u <user> -p <db_name> < database/migrations/2026-12-21-support-tickets.sql
-- Safe to re-run.

ALTER TABLE `tickets`
  ADD COLUMN IF NOT EXISTS `account_code` VARCHAR(64)  NULL,
  ADD COLUMN IF NOT EXISTS `topic`        VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS `subject`      VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS `created_at`   DATETIME     NULL,
  ADD COLUMN IF NOT EXISTS `updated_at`   DATETIME     NULL,
  ADD INDEX IF NOT EXISTS `idx_t_account_updated` (`account_code`, `updated_at`);

CREATE TABLE IF NOT EXISTS `ticket_messages` (
  `id`           BIGINT      NOT NULL AUTO_INCREMENT,
  `ticket_id`    VARCHAR(64) NOT NULL,
  `author`       VARCHAR(16) NOT NULL, -- customer | support
  `account_code` VARCHAR(64) NULL,     -- who wrote it (customer or staff account)
  `body`         TEXT        NOT NULL,
  `created_at`   DATETIME    NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tm_ticket` (`ticket_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `ticket_attachments` (
  `id`            BIGINT       NOT NULL AUTO_INCREMENT,
  `ticket_id`     VARCHAR(64)  NOT NULL,
  `message_id`    BIGINT       NOT NULL,
  `stored_name`   VARCHAR(64)  NOT NULL, -- random name on disk, never the uploaded name
  `original_name` VARCHAR(200) NOT NULL,
  `mime`          VARCHAR(32)  NOT NULL, -- image/png | image/jpeg | application/pdf (checked by content)
  `size_bytes`    INT          NOT NULL,
  `created_at`    DATETIME     NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ta_stored` (`stored_name`),
  KEY `idx_ta_ticket` (`ticket_id`, `message_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Topic list shown on the form; added only when the table is empty.
INSERT INTO `ticket_questions` (`topic`)
SELECT t.topic FROM (
  SELECT 1 AS n, 'Adding or withdrawing funds' AS topic UNION ALL
  SELECT 2, 'Orders and trades' UNION ALL
  SELECT 3, 'Holdings and portfolio' UNION ALL
  SELECT 4, 'Mutual funds and SIPs' UNION ALL
  SELECT 5, 'Reports and statements' UNION ALL
  SELECT 6, 'Account details and KYC' UNION ALL
  SELECT 7, 'Login and security' UNION ALL
  SELECT 8, 'Something else'
) t
WHERE NOT EXISTS (SELECT 1 FROM `ticket_questions`)
ORDER BY t.n;
