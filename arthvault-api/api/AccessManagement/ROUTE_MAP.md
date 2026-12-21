# AccessManagement route map

Handlers live in `api/AccessManagement/routes.js` (`module.exports = { ... }`). Each route keeps
the middleware it already has in `router/index.js`; the handler runs after it.

Wiring example: `const Access = load("../api/AccessManagement/routes");` then
`live("post", "/access/login", [], Access, "login");` (or the router's equivalent).

| Method | Route (under /api/v1) | Handler export | Middleware | Service used | Status |
|---|---|---|---|---|---|
| POST | `/access/login` | `login` | none | `controller/CustomerLogin` (password check + send mobile OTP) | live (sends SMS through MSG91) |
| POST | `/access/validatecotp` | `validateCustomerOTP` | none | `controller/ValidateCustomerOTP` (+ `UserInfo.GetCustomerFromCustomerID` for the role cookie) | live |
| POST | `/access/sendotp` | `sendOTP` | none | `controller/SendEmailOTP` | live (sends email) |
| POST | `/access/validateotp` | `validateOTP` | none | `controller/ValidateOTP` | live |
| POST | `/access/sendotp/token` | `sendTokenOTP` | none | `controller/CustomerTokenLogin.SendCustomerTokenOTP` | live (sends email) |
| POST | `/access/validateotp/token` | `validateTokenOTP` | none | `Common/Crypt.decrypt` + `ClientInfo/GetAccountDetails` + `controller/ValidateOTP` + `controller/GetCredentials` (in place of `CustomerTokenLogin.ValidateCustomerTokenOTP`, which issues a token without checking the OTP) | live |
| GET | `/access/accounts` | `accounts` | EmailAuth | `controller/GetAccounts` | live |
| GET | `/access/credentials` | `credentials` | EmailAuth | `controller/GetAccounts` (ownership check) + `controller/GetCredentials` | live |
| GET | `/access/checkadmin` | `checkAdmin` | AdminAuth | SQL lookup in `swiftfolios_admin_accounts` (no service survives) | live |
| POST | `/access/logout` | `logout` | UserAuth | `controller/AppController.CustomerLogout` | live |
| POST | `/access/reset/validate` | `resetValidate` | none | `controller/ResetPassword.ValidateCustomerDetails` | live (sends SMS) |
| POST | `/access/reset/otp` | `resetOTP` | none | `controller/ResetPassword.ValidateResetOTP` | live |
| POST | `/access/reset/password` | `resetPassword` | none | `ResetPassword.ResetCustomerPassword` (gap) | gap: 501 |
| POST | `/access/signup/validateotp` | `signupValidateOTP` | none | `controller/SignupValidateOTP` | live |
| POST | `/access/signup/validatepan` | `signupValidatePAN` | none | `controller/SignupValidation` (gap) | gap: 501 |
| GET | `/access/signup/getpan` | `signupGetPAN` | none | `controller/GetPanDetails` exists but is not called | gap: 501 (kept off: its pre-check SignupValidation is a gap, see below) |
| POST | `/access/signup/account` | `signupAccount` | none | `controller/SignupAccount` | live (JSON body only; needs email + mobile verified by `signupValidateOTP` within 30 min) |
| GET | `/checktoken` | `checkToken` | UserAuth | none (UserAuth does the check) | live |
| GET | `/getuserinfo` | `getUserInfo` | UserAuth | `ClientInfo/GetSwiftAccount` | live |

## Request / response contract (from the web app)

| Route | Input | Success body | Cookies set (all readable, sameSite lax, secure in production, 8h) |
|---|---|---|---|
| login | body `customer_id`, `customer_password` | `{error:false, type:"LOCAL"\|"API"}`; first login: `{error:true, first_login:true}` | none |
| validatecotp | body `customer_id`, `otp`, optional `app` ("true" marks the mobile-app login) | `{error:false, token, advisor, user_role}` | `token`, `role` |
| sendotp | query `email`, `role` (USER default, SUPERADMIN, DEALER), `verify` ("true" default, "false") | `{error:false, status:"success"}`; no account: `{error:true, status:"accounterror"}` | none |
| validateotp | query `email`, `otp`, `type` (USER, ADMIN, DEALER, OTHER) | USER/ADMIN/DEALER: `{error:false, token, advisor[, account_code]}`; OTHER: `{error:false, verified:true}` | USER: `auth_token`; ADMIN: `admin_token` |
| sendotp/token | body `token` | `{error:false, status}` | none |
| validateotp/token | body `token`, `otp` | `{error:false, token, advisor, user_role, name, account_code}` | `token`, `role` |
| accounts | `auth_token` (cookie or query) | `{error:false, data:[accounts]}` | none |
| credentials | `auth_token` + query `account_code` | `{error:false, token, advisor, user_role, name, account_code}` | `token`, `role` |
| checkadmin | `token` (query; AdminAuth reads the `token` cookie first) | `{error:false, admin:true}`; not an admin: 403 | none |
| logout | `token` | `{error:false}` | clears `token`, `role`, `auth_token`, `advisor`, `app` |
| reset/validate | body `customer_id`, `pan` | `{error:false, type}` | none |
| reset/otp | body `customer_id`, `otp` | `{error:false}` | none |
| signup/validateotp | body `type` ("email"\|"number"), `value`, `otp` (6 digits) | `{error:false, message:"OTP Valid"}` | none |
| signup/account | JSON body `pan`, `name`, `email`, `mobile`, optional `address` {address_line_1..3, city, state, country, pincode, full}, optional `aadhaar` | `{error:false, message}` | none |
| checktoken | `token` | `{error:false}` | none |
| getuserinfo | `token` | `{error:false, data:{pan, name, mobile, email, user_role, account_code, super_user_code, brokers, role_type}}` | none |

Bad input answers 400 `{error:true, message}`. Too many wrong OTPs / passwords or OTP sends
answers 429. Business failures (wrong OTP, wrong password) answer 200 `{error:true, message}`
because the web app reads them from a successful response.

## Input rules and limits (in memory, per process, 15-minute window)

- `customer_id`: printable ASCII, 1-64 characters (the DB collation ignores accents and
  zero-width characters, so look-alike IDs would otherwise each get their own counter).
- Emails: checked with a linear-time regex before `exports/Validation.validateEmail`, whose
  regex backtracks exponentially (a ~40 character crafted value froze the event loop).
- Link `token`: hex with an even length.
- Wrong OTPs: 5 per OTP target. Mobile OTPs are counted per mobile number, shared by
  `validatecotp`, `reset/otp` and `signup/validateotp` (they read the same table), plus 5 per
  customer ID. Email OTPs are counted per email, shared by `validateotp`, `validateotp/token`
  and `signup/validateotp`.
- Wrong passwords: 10 per customer ID. Wrong customer ID / PAN pairs: 5 per customer ID.
- OTP sends: 5 per email (shared by `sendotp` and `sendotp/token`), 5 per customer ID (login,
  reset), and 20 `sendotp` / `sendotp/token` requests per client address (any target,
  "accounterror" answers included).
- `accounts` returns only these fields per account: account_code, name, email, mobile, pan,
  user_role, status, super_user_code, role_name, role_type, role_access, color.
- `signup/account`: `name` may not contain control characters or `<` `>`.
