-- Mutual fund NAVs from AMFI (public daily data) and the rebuilt MF Watchlist.
-- Filled by: npm run import:amfi-nav (see database/README.md). Every NAV keeps its own date.
-- Usage: mariadb -u <user> -p <db_name> < database/migrations/2026-12-21-mf-nav.sql
-- Safe to re-run.

CREATE TABLE IF NOT EXISTS `mf_schemes` (
  `amfi_code`       VARCHAR(16)   NOT NULL,
  `scheme_name`     VARCHAR(300)  NOT NULL,
  `plan`            VARCHAR(64)   NULL,
  `scheme_option`   VARCHAR(100)  NULL,
  `fund_house`      VARCHAR(150)  NULL,
  `scheme_type`     VARCHAR(40)   NULL,  -- Open Ended | Close Ended | Interval Fund
  `category`        VARCHAR(150)  NULL,  -- e.g. Equity Scheme - Large Cap Fund
  `isin_growth`     VARCHAR(12)   NULL,  -- ISIN Div Payout / ISIN Growth
  `isin_reinvest`   VARCHAR(12)   NULL,
  `latest_nav`      DECIMAL(18,4) NULL,
  `latest_nav_date` DATE          NULL,
  `updated_at`      DATETIME      NULL,
  PRIMARY KEY (`amfi_code`),
  KEY `idx_mfs_isin` (`isin_growth`),
  KEY `idx_mfs_nav_date` (`latest_nav_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `mf_nav_history` (
  `amfi_code` VARCHAR(16)   NOT NULL,
  `nav_date`  DATE          NOT NULL,
  `nav`       DECIMAL(18,4) NOT NULL,
  PRIMARY KEY (`amfi_code`, `nav_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- The watchlist table existed with BSE scheme fields only; add the AMFI code and when it was added.
ALTER TABLE `frontend_mf_watchlist`
  ADD COLUMN IF NOT EXISTS `amfi_code`  VARCHAR(16) NULL,
  ADD COLUMN IF NOT EXISTS `created_at` DATETIME    NULL,
  ADD UNIQUE INDEX IF NOT EXISTS `uq_mfw_account_amfi` (`account_code`, `amfi_code`);
