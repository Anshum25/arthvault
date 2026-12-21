-- Private Angel One integration: order records, audit trail and the single-submission lock.
-- Idempotent; safe to run more than once. Also appended to database/schema.sql.

CREATE TABLE IF NOT EXISTS `broker_orders` (
  `id`                  CHAR(16)      NOT NULL,          -- internal reference, also sent as the broker ordertag
  `account_code`        VARCHAR(64)   NOT NULL,          -- ArthVault owner account
  `broker`              VARCHAR(32)   NOT NULL,
  `broker_account`      VARCHAR(32)   NOT NULL,          -- masked broker client code only
  `exchange`            VARCHAR(8)    NOT NULL,
  `symbol`              VARCHAR(40)   NOT NULL,
  `broker_symbol`       VARCHAR(48)   NOT NULL,
  `instrument_token`    VARCHAR(32)   NOT NULL,
  `side`                VARCHAR(4)    NOT NULL,
  `quantity`            INT           NOT NULL,
  `limit_price`         VARCHAR(16)   NOT NULL,          -- exact string sent to the broker
  `product`             VARCHAR(16)   NOT NULL,
  `order_type`          VARCHAR(16)   NOT NULL,
  `state`               VARCHAR(24)   NOT NULL,
  `review_hash`         CHAR(64)      NOT NULL,
  `review_expires_at`   DATETIME(3)   NOT NULL,
  `reference_price`     DECIMAL(14,2) NULL,
  `estimated_charges`   DECIMAL(14,2) NULL,
  `broker_order_id`     VARCHAR(64)   NULL,
  `broker_unique_id`    VARCHAR(64)   NULL,
  `broker_status`       VARCHAR(64)   NULL,
  `broker_message`      VARCHAR(255)  NULL,
  `filled_quantity`     INT           NULL,
  `average_price`       DECIMAL(14,2) NULL,
  `submitted_at`        DATETIME(3)   NULL,
  `last_checked_at`     DATETIME(3)   NULL,
  `acknowledged_at`     DATETIME(3)   NULL,
  `created_at`          DATETIME(3)   NOT NULL,
  `updated_at`          DATETIME(3)   NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_broker_orders_broker_id` (`broker`, `broker_order_id`),
  KEY `idx_broker_orders_account` (`account_code`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `broker_order_events` (
  `id`         BIGINT       NOT NULL AUTO_INCREMENT,
  `order_id`   CHAR(16)     NOT NULL,
  `at`         DATETIME(3)  NOT NULL,
  `from_state` VARCHAR(24)  NULL,
  `to_state`   VARCHAR(24)  NOT NULL,
  `detail`     VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_broker_order_events_order` (`order_id`, `at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row. `holder` is the order id currently being submitted or awaiting reconciliation;
-- while it is set, no other order can be submitted.
CREATE TABLE IF NOT EXISTS `broker_submit_lock` (
  `id`       TINYINT     NOT NULL,
  `holder`   CHAR(16)    NULL,
  `taken_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO `broker_submit_lock` (`id`, `holder`) VALUES (1, NULL);
