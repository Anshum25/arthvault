# Arthvault database (inferred schema)

No original DDL or database dump was recovered with this codebase. Both SQL
files here were **reconstructed from the SQL the backend issues** (`api/`,
`exports/`, `connection/`). Treat them as a best-effort starting point, not
as the production schema.

| File | Contents |
|------|----------|
| `schema.sql` | 74 `CREATE TABLE IF NOT EXISTS` statements. Each has an `-- inferred from:` comment listing the source files. |
| `seed.sql` | Reference rows whose key values appear literally in the code: 3 roles and 3 broker rows. Uses `INSERT IGNORE` and has an evidence comment per row. |
| `seeds/demo-family-member.sql` | Development only: a second sample customer, `DEMO0002` (no login), with a few holdings, to try family portfolios from the demo account (invite with email `demo.member@example.invalid`, PAN `ZZZZZ9999Z`). Remove with `seeds/demo-family-member-remove.sql`. |
| `migrations/2026-12-21-family-invites.sql` | Table for family portfolio invite codes (salted hashes only). Needed by the Family Portfolios page. |
| `migrations/2026-12-21-support-tickets.sql` | Adds owner, topic, subject and timestamps to `tickets`, plus `ticket_messages` and `ticket_attachments`, and fills the topic list. Needed by the Raise Ticket page. Attachment files are stored on disk in `TICKET_FILES_DIR` (default `arthvault-api/storage/ticket-files`, git-ignored), never in the database or the repo. |
| `seeds/demo-support-tickets.sql` | Development only: two sample tickets for `DEMO0001` (one answered, one closed). Remove with `seeds/demo-support-tickets-remove.sql`. |
| `migrations/2026-12-21-mf-nav.sql` | AMFI scheme list and dated NAV history (`mf_schemes`, `mf_nav_history`), and the AMFI code on `frontend_mf_watchlist`. Needed by the MF Watchlist page; fill with `npm run import:amfi-nav`. |
| `seeds/demo-mf-watchlist.sql` | Development only: four schemes on `DEMO0001`'s MF watchlist. |
| `seeds/demo-account.sql` | Development only: sample holdings, cash, stock and MF orders, fund requests and watchlist for the demo account `DEMO0001`. Re-runnable (replaces that account's rows); remove with `seeds/demo-account-remove.sql`. No closing prices on purpose (`nse_bhav_latest` is shared and shown as real NSE closes). |

## How to load

Requirements: MariaDB >= 10.3 or MySQL >= 8.0.23. Three tables use
`INVISIBLE` columns (see below).

```bash
# create an empty database (name must match DB_NAME in .env)
mariadb -u <user> -p -e "CREATE DATABASE IF NOT EXISTS <db_name> CHARACTER SET utf8mb4;"

mariadb -u <user> -p <db_name> < database/schema.sql
mariadb -u <user> -p <db_name> < database/seed.sql
```

For the bundled local server (`.localdb/`):

```bash
mariadb --socket=$PWD/.localdb/mysql.sock -uroot <db_name> < database/schema.sql
mariadb --socket=$PWD/.localdb/mysql.sock -uroot <db_name> < database/seed.sql
```

Both files are idempotent: tables are `IF NOT EXISTS` and seeds are
`INSERT IGNORE`, so you can re-run them. They never drop or alter existing
tables. If a table already exists with a different shape, it is left unchanged.

The app connects using `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and
`DB_NAME` from `.env` (see `connection/index.js`).

## NSE closing prices (`nse_bhav_latest`)

The dashboard values holdings and the watchlist at NSE end-of-day closes from
`nse_bhav_latest`. Load them from the NSE cash-market bhavcopy:

```bash
npm run import:bhavcopy -- --date 2026-12-18             # download that day from NSE's archive
npm run import:bhavcopy -- ~/Downloads/BhavCopy_NSE_CM_0_0_0_20261218_F_0000.csv.zip
npm run import:bhavcopy -- --date 2026-12-18 --dry-run   # parse and report only
```

- Accepts the current UDiFF file (`BhavCopy_NSE_CM_...csv.zip`) and the older
  `cm18DEC2026bhav.csv` format, zipped or not.
- The table holds **one trading day**. An import replaces every row in a single
  transaction, so a failed import leaves the previous day in place.
- It refuses a file older than the date already loaded (pass `--force` to
  allow it), a file with fewer than 500 rows (`--min-rows N` changes this) and
  a file whose rows have more than one trade date.
- These are closing prices, not live quotes. NSE publishes the file after the
  close (usually by about 6 pm IST), so run the import once per trading day.
- If NSE refuses the automated download (403), download the file from
  nseindia.com > All Reports > Equities > "CM - Bhavcopy" and pass its path.

## Mutual fund NAVs (`mf_schemes`, `mf_nav_history`)

The MF Watchlist shows NAVs published by AMFI (the Association of Mutual Funds
in India), which posts every scheme's NAV once a day. Load them with:

```bash
npm run import:amfi-nav -- --latest                            # today's NAVAll.txt (run daily)
npm run import:amfi-nav -- --from 2025-12-15 --to 2026-12-20   # backfill history, 30 days per download
npm run import:amfi-nav -- ~/Downloads/NAVAll.txt --dry-run    # a downloaded file; parse and report only
```

- Reads both AMFI files: the latest NAVs (`NAVAll.txt`) and the NAV history
  report. Their columns are in a different order and are found by header name.
- Every NAV keeps its own date. AMFI's latest file also lists closed or
  suspended schemes whose last NAV is years old; the watchlist marks those as
  "Not updated since …". Rows with a zero NAV are skipped.
- Each import is one transaction and can be re-run: NAVs are upserted by
  (scheme, date), and a scheme's latest NAV never moves back to an older date.
- Returns (1W to 1Y) and day change use only stored NAVs. Backfill a year of
  history once so they can be shown; without it they show "—". A year is about
  2.2 million rows (~165 MB).
- AMFI publishes by about 11 pm IST. If the download fails, save the file from
  amfiindia.com and pass its path.

## How the schema was inferred

- **Tables and columns**: the union of every column the code reads or writes
  (`SELECT`, `INSERT` column lists, `UPDATE ... SET`, `WHERE`, `JOIN`, JS
  property reads on result rows). When the code disagreed on a type, the
  widest compatible type was used.
- **Nullability**: every non-key column is NULLable, because many INSERTs
  omit columns.
- **Keys**: a key is declared only where the code depends on it:
  `ON DUPLICATE KEY UPDATE`, `REPLACE INTO`, ids left out of INSERTs and read
  back afterwards (AUTO_INCREMENT), upserts, delete-then-insert, or
  insert-if-absent checks. Weaker hints (code that takes `result[0]`) get a
  plain `INDEX`, not a `UNIQUE` key.
- **Surrogate ids**: tables with no evidenced primary key get
  `id BIGINT AUTO_INCREMENT PRIMARY KEY`.
- **Positional INSERTs**: some code inserts with no column list
  (`INSERT INTO t VALUES (...)`). Those tables keep exactly the column count
  and order the code expects:
  - `family_portfolios`
  - `frontend_app_pin`
  - `frontend_user_tasks`
  - `frontend_cash_managed`, `smallCase_orders` and `frontend_user_indices`:
    their surrogate `id` is `INVISIBLE`, so it is skipped by `SELECT *` and by
    positional INSERTs.
  - `NSE_500_stockList` has exactly 5 columns, because
    `AdminManagement/services/GetStock.js` UNIONs a 5-column SELECT with
    `SELECT * FROM NSE_500_stockList`.
- **Names**: table and column names keep the exact case used in the code.
  This matters on Linux, where `lower_case_table_names=0`. The legacy
  `swiftfolios_` table prefix is kept because the code queries those names;
  renaming the tables would need a matching code change.

The schema was test-loaded into a scratch database (`arthvault_schema_test`)
on MariaDB 12.2. The statement shapes the code uses were then replayed
against it: the positional inserts, `ON DUPLICATE KEY`, `REPLACE INTO`, the
GetStock UNION, and order_book inserts with empty strings.

## Known gaps

**Lost code means unknown columns.** Several writers and readers were not
recovered, so these tables are certainly incomplete:
- `tickets`: only `ticket_id` and `status` are known. The ticket JSON hints at
  `account_code`, `subject`, `description`, `filesUploaded`, `fileUrls` and
  `createdAt`.
- `mf_orderbooksip`: the SIP writer and readers are lost.
- `mf_master_benchmark_list`: only `SELECT *` survives, so it has an `id`
  column only.
- `bonds_orderbook`: only an UPDATE survives.
- `research_section`, `broker_contact`, `smallCase_daily_valuation`.

**Request-body columns.** `AdminManagement/services/UpdateUserData.js` builds
`UPDATE user_accounts SET ...` from whatever keys the request body sends.
Add any extra `user_accounts` columns the admin UI posts.

**Column names guessed from JS variables.** These positional inserts give
values but no column names:
- `smallCase_orders.purchase_date`
- `frontend_user_tasks` columns 2-5. Column 2 is named `account_code`.

**Conflicting writers on `frontend_user_indices`.**
- `Common/index.js` writes rows keyed by `account_code`.
- `Backoffice/controller/OnboardClient.js` writes rows keyed by `pan`.

The schema has both columns (`pan` is INVISIBLE) so both statements work.
However, rows written by one path are not visible to the other path's reads.

**order_book types.**
- The price and charge columns (`Net`, `Brokerage`, `trxnPrice`, ...) are
  `VARCHAR(32)`, because the code inserts `''` into them. Arithmetic in SQL
  relies on implicit casts or `CAST(... AS DECIMAL)`.
- `Date` is `DATETIME`. `Backoffice/controller/AvailableStock.js` compares
  `Date='YYYY-MM-DD'`, which only matches rows stored at midnight.
- `order_type` exists only because `ModifyOrder.UpdateMarketOrder` writes it.
  This is probably a typo for `orderType`.

**Keys that may be too loose or too strict.**
- These are plain indexes, because the extractors disagreed or the evidence
  was weak: `customer_kyc`, `broker_config`, `frontend_token`,
  `turnover_tax_rates`, `order_config.api_order_id`.
- These UNIQUE keys come from app-level dedupe logic:
  - `swiftfolios_vertical_activation (account_code, vertical)`
  - `swiftfolios_customer_accounts.customer_id`
  - `frontend_mf_watchlist`
  - `customer_scheme_portfolios.scheme_customer`
  - `report_history (report_id, report_date)`
  - `smallCase_portfolios_details (account_code, pName)`
- `report_schedule.report_id` is `VARCHAR`. The insert in
  `ReportsManagement/CreateReportSchedule.js` is lost; if it relied on
  AUTO_INCREMENT, that insert will fail.

**Yearly NAV tables.** `MFManagement/services/navFetcher.js` reads
`mf_master_nav_<year>`: wide tables with one `DD-MM-YYYY` column per date. No
code calls it and nothing creates these tables, so only a commented template
is included in `schema.sql`.

**Market and reference data is not seeded.** An external feed must load these
tables:
- NSE/BSE bhav copies and the security masters
- index OHLC tables (`IndexData_NSE_BSE*`)
- `mf_master_*` products, NAVs and categories
- `mf_master_static_*` dropdown lists
- the holiday list
- `turnover_tax_rates`: brokerage-charge calculation fails without it
- `etf_stocks`
- `fundamental_data_screener_market`

**Seed values that are not in the code.**
- `role_access` lists are seeded as `''`. Real permissions are unknown.
- The `SUPERADMIN` role is looked up by `role_title` (`SendEmailOTP`,
  `UserInfo`), but its `role_code` is not in the code. It is not seeded, so
  super-admin email login fails until you add that row.
- Internal staff roles (codes containing `T`/`O`/`M`) are unknown.
- Broker contact details are unknown.

**SQL mode.**
- `Portfolios/controller/GetPortfolio.js` mixes aggregated and non-aggregated
  columns, so it fails under `ONLY_FULL_GROUP_BY`. MySQL 8 enables that mode
  by default; MariaDB does not.
- Several inserts pass JS values such as `'undefined'` or `''` into DECIMAL
  or DATE columns, which `STRICT_TRANS_TABLES` rejects. If such inserts fail,
  either fix them in the code or relax `sql_mode`.

**Code bugs found while inferring the schema (not fixed here).**
`ClientManagement/index.js` calls `AddKYCCustomer` with 2 arguments instead of
3, so `customer_kyc.pan` is inserted as `undefined`.
