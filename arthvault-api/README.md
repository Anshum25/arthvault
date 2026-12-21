# arthvault-api

Express API for Arthvault (portfolio management, orders, funds, reports).

This code was recovered from editor caches and about 42% of it was lost. It runs in **gap mode**:
code that survived works, and endpoints whose code was lost answer `501 Not Recovered`
instead of crashing. `router/ROUTES.md` lists every route and its state.

## Run locally

```bash
cp .env.example .env          # fill in values; never commit .env
npm install
mysql -u root -p < database/schema.sql   # creates the tables (see database/README.md)
mysql -u root -p arthvault_dev < database/seed.sql
node index.js                 # listens on PORT (default 10000)
curl localhost:10000/api/v1/health       # {"ok":true,"name":"Arthvault"}
```

Node 22, MySQL 8 or MariaDB 10.6+. Redis is optional (bullmq queues).

## Configuration

Every brand value, key and URL comes from `.env` (see `.env.example`). Nothing points at third-party
company servers by default. Features stay off until their keys are set:

| Feature | Variables |
|---|---|
| Login OTP by email | `SMTP_*` |
| Login OTP by SMS | `MSG91_AUTH_KEY`, sender and DLT ids |
| WhatsApp alerts | `TWILIO_*`, `OPS_WHATSAPP_NUMBER` |
| Payments | `RAZORPAY_ID`, `RAZORPAY_SECRET` (otherwise 503) |
| File storage | `AWS_*` / S3 bucket |
| Holdings sync cron | `HOLDINGS_API_*` (skipped when unset) |
| Cron and trade-upload endpoints | `OPS_API_KEY`, sent as header `x-ops-key` (closed when unset) |

## Security notes before production

In place:
- SQL values are escaped with `exports/SqlEscape.js` (`mysql.escape`); new code should use `?` placeholders.
- CORS only allows the origins in `CORS_ORIGINS` (default `APP_URL`) to send cookies.
- Admin routes need a valid token whose account is in `swiftfolios_admin_accounts`.
- OTPs are single-use, and the login, OTP and reset routes are rate-limited.
- `/crons/*` and `/trades/upload` need the `x-ops-key` header.
- `/funds/request` takes only a signed link token (`api/FundsManagement/services/FundsLinkToken.js`).
- Requests that take longer than `REQUEST_TIMEOUT_MS` get a 504; a late reply can't crash the server.

Still to do:
- Customer passwords use reversible encryption and bonds-broker passwords are plain text. Move both to bcrypt or argon2.
- All JWTs are `{id}` with no type claim, so one kind of token can be presented as another. Add a `typ` claim when issuing and check it in each auth middleware.
- `api/Common/Crypt.js` (used for `/trades/broker` link tokens) uses a fixed IV and no MAC. Replace it with signed tokens like `FundsLinkToken`.
- Rate limits and the signup "verified" state are kept in process memory. With several instances or PM2 cluster mode, move them to Redis or the database.
- Behind a CDN, set `TRUST_PROXY` so `req.ip` is the real client address; the per-IP limits depend on it.
- Put the API behind HTTPS and set `APP_URL`, `API_PUBLIC_URL` and `CORS_ORIGINS` to the real domains.
