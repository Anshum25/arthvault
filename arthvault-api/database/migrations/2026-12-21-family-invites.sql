-- Family portfolio invites (rebuilt family feature).
-- A member is added to a family portfolio only after they enter a one-time code sent to their own
-- registered email. Only a salted hash of the code is stored; codes expire and lock after 5 tries.
-- Usage: mariadb -u <user> -p <db_name> < database/migrations/2026-12-21-family-invites.sql
-- Safe to re-run.

CREATE TABLE IF NOT EXISTS `family_invites` (
  `id`             BIGINT       NOT NULL AUTO_INCREMENT,
  `portfolio_id`   VARCHAR(64)  NOT NULL,
  `owner_code`     VARCHAR(64)  NOT NULL,
  `member_account` VARCHAR(64)  NOT NULL,
  `code_salt`      CHAR(32)     NOT NULL,
  `code_hash`      CHAR(64)     NOT NULL,
  `expires_at`     DATETIME     NOT NULL,
  `attempts`       INT          NOT NULL DEFAULT 0,
  `status`         VARCHAR(16)  NOT NULL DEFAULT 'pending', -- pending | accepted | expired | locked | cancelled
  `created_at`     DATETIME     NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fi_portfolio_status` (`portfolio_id`, `status`),
  KEY `idx_fi_owner_created` (`owner_code`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
