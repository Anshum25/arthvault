// AccessManagement HTTP handlers: customer login, email/mobile OTP, account switching,
// admin check, logout, password reset and signup.
//
// [recovered] The original (req, res) adapters were lost; only the service functions in
// ./controller survived. These handlers were rebuilt from the web app's calls
// (arthvault-web/src/components/AccessManagement/*, AdminManagement/*, AccountComponents/Auth.js,
// MainPage.js, Header/HeaderOptions.js, KYCManagement/KYCForm.js, RolesManagement/RoleAddition.js)
// and call the surviving services. ROUTE_MAP.md lists route -> export -> middleware -> service.
//
// Rules followed here:
// - A JWT is only handed out after the service has verified the password + OTP, or the OTP.
// - Input is checked (type, length, format) before any service runs; bad input -> 400.
// - Services that are gaps (notRecovered) answer 501; other failures answer 500 without details.
// - Nothing secret (OTP, password, token, PAN) is logged.
// - Repeated wrong OTPs / passwords and repeated OTP sends are throttled (in memory, per process).
//   Counters are keyed by the OTP target (mobile / email), so every route that checks the same
//   OTP table shares one counter; customer IDs must be printable ASCII so that collation
//   look-alikes cannot each get a fresh counter.
// - Emails are pre-checked with a linear-time regex before exports/Validation.validateEmail
//   (whose regex backtracks exponentially on crafted input).
//
// Cookies: the web app reads "token", "role", "auth_token" and "admin_token" with
// document.cookie (exports/CookieManagement.js GetCookie) and passes them on as ?token=...
// query parameters, so these cookies cannot be httpOnly. They are set with sameSite "lax",
// secure in production, and the same 8h lifetime as the JWT (controller/GenerateJWTToken.js).

const jwt = require("jsonwebtoken");
const { NotRecoveredError, sendNotRecovered } = require("../../exports/NotRecovered");
const { ExecuteQuery } = require("../../exports/ExecuteQuery");
const { validateEmail } = require("../../exports/Validation");

// ---------------------------------------------------------------------------------------
// Services, loaded on first use. If one fails to load, only the routes that need it answer
// 501 instead of the whole module failing.
// ---------------------------------------------------------------------------------------
const SERVICES = {
  CustomerLogin: () => require("./controller/CustomerLogin"),
  ValidateCustomerOTP: () => require("./controller/ValidateCustomerOTP"),
  SendEmailOTP: () => require("./controller/SendEmailOTP"),
  ValidateOTP: () => require("./controller/ValidateOTP"),
  CustomerTokenLogin: () => require("./controller/CustomerTokenLogin"),
  GetAccounts: () => require("./controller/GetAccounts"),
  GetCredentials: () => require("./controller/GetCredentials"),
  AppController: () => require("./controller/AppController"),
  ResetPassword: () => require("./controller/ResetPassword"),
  SignupValidateOTP: () => require("./controller/SignupValidateOTP"),
  SignupAccount: () => require("./controller/SignupAccount"),
  UserInfo: () => require("./controller/UserInfo"),
  Crypt: () => require("../Common/Crypt"),
  GetAccountDetails: () => require("../ClientInfo/GetAccountDetails"),
  GetSwiftAccount: () => require("../ClientInfo/GetSwiftAccount"),
};

function service(name) {
  try {
    return SERVICES[name]();
  } catch (err) {
    console.error(`[access] service ${name} failed to load: ${(err && (err.code || err.name)) || "error"}`);
    throw new NotRecoveredError(`${name} (module failed to load)`);
  }
}

// ---------------------------------------------------------------------------------------
// Handler wrapper: NotRecoveredError -> 501, anything else -> 500 without internals.
// ---------------------------------------------------------------------------------------
function handler(name, fn) {
  const wrapped = async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (res.headersSent) return;
      if (err instanceof NotRecoveredError) return sendNotRecovered(res, err.feature);
      // Only the error code/name: database messages can contain the SQL text with values.
      console.error(`[access] ${name} failed: ${(err && (err.code || err.name)) || typeof err}`);
      res.status(500).json({ error: true, message: "Something went wrong. Please try again later." });
    }
  };
  Object.defineProperty(wrapped, "name", { value: name });
  return wrapped;
}

// ---------------------------------------------------------------------------------------
// Input helpers
// ---------------------------------------------------------------------------------------
function fromBody(req, key) {
  return req.body && typeof req.body === "object" ? req.body[key] : undefined;
}

// Query first (where the web app sends it), then body.
function fromQueryOrBody(req, key) {
  const q = req.query ? req.query[key] : undefined;
  return q !== undefined ? q : fromBody(req, key);
}

// Returns a trimmed string of 1..max characters, or null. Numbers are accepted and turned
// into strings (OTP inputs); arrays/objects are rejected.
function str(value, max = 256, { trim = true } = {}) {
  if (typeof value === "number" && Number.isFinite(value)) value = String(value);
  if (typeof value !== "string") return null;
  const v = trim ? value.trim() : value;
  if (v.length < 1 || v.length > max) return null;
  return v;
}

const OTP_RE = /^\d{4,8}$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const MOBILE_RE = /^\d{10}$/;
const HEX_RE = /^[0-9a-fA-F]+$/;
// Printable ASCII only. The DB collation (utf8mb4_uca1400_ai_ci) treats accented letters and
// zero-width characters as equal to plain ones, so "ABC1", "ÀBC1" and "AB\u200bC1" all match the
// same customer; without this rule each variant would get its own throttle counter.
const CUSTOMER_ID_RE = /^[\x21-\x7E]{1,64}$/;
// Same language as exports/Validation.validateEmail, but linear-time. validateEmail's own regex
// backtracks exponentially (a ~40 character non-matching input blocks the event loop for
// minutes), so it only ever sees input that already passed this check.
const SAFE_EMAIL_RE = /^\w+(?:[.-]\w+)*@\w+(?:[.-]\w+)*\.\w{2,3}$/;

function email(value) {
  const v = str(value, 254);
  if (!v || !SAFE_EMAIL_RE.test(v)) return null;
  return validateEmail(v) ? v : null;
}

function customerId(value) {
  const v = str(value, 64);
  return v && CUSTOMER_ID_RE.test(v) ? v : null;
}

// Last 10 digits of a stored mobile number ("+91 98765 43210" -> "9876543210"), used as the
// throttle key for everything that checks the mobile OTP table (it is keyed by mobile).
function mobileKey(value) {
  const d = String(value === undefined || value === null ? "" : value).replace(/\D/g, "");
  return d.length >= 10 ? d.slice(-10) : null;
}

// Client address (Express resolves X-Forwarded-For only for the proxies index.js trusts).
function clientIp(req) {
  if (req && typeof req.ip === "string" && req.ip) return req.ip;
  return (req && req.socket && req.socket.remoteAddress) || "unknown";
}

function bad(res, message) {
  return res.status(400).json({ error: true, message });
}

// ---------------------------------------------------------------------------------------
// Throttling (in memory, per process). Keys are "<scope>:<identifier>".
// ---------------------------------------------------------------------------------------
const WINDOW_MS = 15 * 60 * 1000;
const LIMITS = {
  otpFail: 5, // wrong OTPs per OTP target
  loginFail: 10, // wrong customer ID / password per customer ID
  resetFail: 5, // wrong customer ID / PAN per customer ID
  send: 5, // OTP messages sent per target
  sendIp: 20, // email OTP requests per client address (any target)
};
const buckets = new Map();

// Expired entries are removed at most once a minute (a full scan on every request would let a
// flood of distinct keys turn each request into an O(n) walk), and each map is capped so a
// flood cannot grow memory without bound: past the cap the oldest entries are dropped.
const SWEEP_EVERY_MS = 60 * 1000;
const MAX_ENTRIES = 50000;
const lastSweep = new WeakMap();

function sweep(map, now) {
  if (map.size >= 5000 && now - (lastSweep.get(map) || 0) >= SWEEP_EVERY_MS) {
    lastSweep.set(map, now);
    for (const [key, v] of map) if ((v.resetAt || v) <= now) map.delete(key);
  }
  while (map.size >= MAX_ENTRIES) map.delete(map.keys().next().value);
}

function isLimited(key, max) {
  const b = buckets.get(key);
  return !!b && b.resetAt > Date.now() && b.count >= max;
}

function hit(key) {
  const now = Date.now();
  sweep(buckets, now);
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else b.count += 1;
}

function clearHits(key) {
  buckets.delete(key);
}

function tooMany(res) {
  return res.status(429).json({ error: true, message: "Too many attempts. Please try again later." });
}

const k = (scope, id) => `${scope}:${String(id).toLowerCase()}`;

// ---------------------------------------------------------------------------------------
// Signup: remembers which email / mobile passed /access/signup/validateotp, so that
// /access/signup/account only accepts details whose OTPs were really verified.
// ---------------------------------------------------------------------------------------
const VERIFIED_TTL_MS = 30 * 60 * 1000;
const verifiedSignup = new Map();

function markVerified(type, value) {
  const now = Date.now();
  sweep(verifiedSignup, now);
  verifiedSignup.set(k(type, value), now + VERIFIED_TTL_MS);
}

function isVerified(type, value) {
  const exp = verifiedSignup.get(k(type, value));
  return !!exp && exp > Date.now();
}

// ---------------------------------------------------------------------------------------
// Cookies
// ---------------------------------------------------------------------------------------
const COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000; // same as the JWT lifetime

function cookieOptions() {
  return {
    httpOnly: false, // read by the web app via document.cookie (see header comment)
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

function setReadableCookie(res, name, value) {
  if (value === undefined || value === null || value === "") return;
  res.cookie(name, String(value), { ...cookieOptions(), maxAge: COOKIE_MAX_AGE_MS });
}

function clearCookie(res, name) {
  res.clearCookie(name, cookieOptions());
}

// Sets the cookies the customer area reads after a login (JWT + role code for the menu).
function customerSession(res, token, user_role) {
  setReadableCookie(res, "token", token);
  setReadableCookie(res, "role", user_role);
}

// ---------------------------------------------------------------------------------------
// POST /access/login   body { customer_id, customer_password }
// Checks the password and sends the mobile OTP. Never issues a token.
// ---------------------------------------------------------------------------------------
const login = handler("login", async (req, res) => {
  const customer_id = customerId(fromBody(req, "customer_id"));
  const password = str(fromBody(req, "customer_password"), 128, { trim: false });
  if (!customer_id || !password) return bad(res, "Please enter customer ID and password");

  const failKey = k("login", customer_id);
  const sendKey = k("send:customer", customer_id);
  if (isLimited(failKey, LIMITS.loginFail) || isLimited(sendKey, LIMITS.send)) return tooMany(res);

  const CustomerLogin = service("CustomerLogin");
  const result = await CustomerLogin(customer_id, password);
  if (!result || typeof result !== "object") throw new Error("unexpected CustomerLogin result");

  if (result.first_login) {
    // Password was correct; the account has never logged in (UI shows its first-login step).
    clearHits(failKey);
    return res.json({ error: true, first_login: true });
  }

  if (result.error && result.message) {
    // Unknown customer ID or wrong password: one message for both (no account probing).
    hit(failKey);
    return res.json({ error: true, message: "Invalid customer ID or password" });
  }

  clearHits(failKey);
  hit(sendKey);

  if (result.error) {
    return res.json({ error: true, message: "Could not send the OTP. Please try again later." });
  }
  return res.json({ error: false, type: result.type });
});

// ---------------------------------------------------------------------------------------
// POST /access/validatecotp   body { customer_id, otp, app? }
// The service verifies the mobile OTP and only then signs the JWT.
// ---------------------------------------------------------------------------------------
// Throttle keys for a mobile-OTP check of one customer: the customer ID, and the OTP target
// (the account's mobile). The mobile OTP table is keyed by mobile and shared by login, password
// reset and signup, so validatecotp, reset/otp and signup/validateotp share one mobile counter.
async function mobileOtpKeys(customer_id) {
  const { GetCustomerFromCustomerID } = service("UserInfo");
  const account = await GetCustomerFromCustomerID(customer_id);
  if (!account) return { account: null, keys: [] };
  const mob = mobileKey(account.mobile);
  return { account, keys: [mob ? k("otp:mobile", mob) : k("otp:account", account.account_code)] };
}

const validateCustomerOTP = handler("validateCustomerOTP", async (req, res) => {
  const customer_id = customerId(fromBody(req, "customer_id"));
  const otp = str(fromBody(req, "otp"), 8);
  if (!customer_id || !otp || !OTP_RE.test(otp)) return bad(res, "Please enter a valid customer ID and OTP");

  // "true" marks the mobile-app login (frontend_app_pin.LOGIN); the web app sends nothing.
  const appValue = fromBody(req, "app") !== undefined ? fromBody(req, "app") : (req.query || {}).app;
  const app = appValue === "true" || appValue === true ? "true" : "false";

  const invalid = () => res.json({ error: true, message: "Entered OTP is invalid" });

  const customerKey = k("otp:customer", customer_id);
  if (isLimited(customerKey, LIMITS.otpFail)) return tooMany(res);

  const { account, keys } = await mobileOtpKeys(customer_id);
  if (!account) {
    hit(customerKey);
    return invalid();
  }
  if (keys.some((key) => isLimited(key, LIMITS.otpFail))) return tooMany(res);

  const ValidateCustomerOTP = service("ValidateCustomerOTP");
  const result = await ValidateCustomerOTP(customer_id, otp, app);

  if (!result || result.error !== false || !result.token) {
    hit(customerKey);
    keys.forEach(hit);
    return invalid();
  }
  clearHits(customerKey);
  keys.forEach(clearHits);

  // Role code for the UI menu ("role" cookie). Only user_role is read from the row.
  const user_role = account.user_role || null;

  customerSession(res, result.token, user_role);
  return res.json({ error: false, token: result.token, advisor: !!result.advisor, user_role });
});

// ---------------------------------------------------------------------------------------
// POST /access/sendotp?email=&role=&verify=
// role: USER (default) | SUPERADMIN | DEALER. verify: "true" (default) = only to an email
// that has an account of that role; "false" = any email (KYC form, role addition).
// ---------------------------------------------------------------------------------------
const SEND_ROLES = ["USER", "SUPERADMIN", "DEALER"];

const sendOTP = handler("sendOTP", async (req, res) => {
  const to = email(fromQueryOrBody(req, "email"));
  const role = fromQueryOrBody(req, "role") === undefined ? "USER" : str(fromQueryOrBody(req, "role"), 16);
  const verify = fromQueryOrBody(req, "verify") === undefined ? "true" : str(fromQueryOrBody(req, "verify"), 5);

  if (!to) return bad(res, "Please enter a valid email address");
  if (!role || !SEND_ROLES.includes(role)) return bad(res, "Invalid role");
  if (verify !== "true" && verify !== "false") return bad(res, "Invalid verify flag");

  const sendKey = k("send:email", to);
  const ipKey = k("send:ip", clientIp(req));
  if (isLimited(sendKey, LIMITS.send) || isLimited(ipKey, LIMITS.sendIp)) return tooMany(res);

  // Every request counts against the client address (also "accounterror" answers, which
  // otherwise allow unlimited probing of which emails have accounts).
  hit(ipKey);

  const SendEmailOTP = service("SendEmailOTP");
  const result = await SendEmailOTP(to, role, verify);
  if (!result || typeof result !== "object") throw new Error("unexpected SendEmailOTP result");

  // An email was attempted (sent or failed): counts against the address.
  if (result.status !== "accounterror") hit(sendKey);
  return res.json({ error: !!result.error, status: result.status === "success" ? "success" : result.status === "accounterror" ? "accounterror" : "error" });
});

// ---------------------------------------------------------------------------------------
// POST /access/validateotp?email=&otp=&type=
// type USER  -> token whose id is the email (web app stores it as the "auth_token" cookie,
//               used by /access/accounts and /access/credentials)
// type ADMIN -> token for the admin account with that email ("admin_token" cookie)
// type DEALER-> token for the dealer account with that email (no web caller found)
// type OTHER -> only says whether the OTP is right (KYC email check); no token
// ---------------------------------------------------------------------------------------
const VALIDATE_TYPES = ["USER", "ADMIN", "DEALER", "OTHER"];

const validateOTP = handler("validateOTP", async (req, res) => {
  const addr = email(fromQueryOrBody(req, "email"));
  const otp = str(fromQueryOrBody(req, "otp"), 8);
  const type = str(fromQueryOrBody(req, "type"), 16);

  if (!addr) return bad(res, "Please enter a valid email address");
  if (!otp || !OTP_RE.test(otp)) return bad(res, "Please enter a valid OTP");
  if (!type || !VALIDATE_TYPES.includes(type)) return bad(res, "Invalid type");

  const failKey = k("otp:email", addr);
  if (isLimited(failKey, LIMITS.otpFail)) return tooMany(res);

  const ValidateOTP = service("ValidateOTP");
  const result = await ValidateOTP(addr, otp, type);

  // Success shapes: USER {error:false, token}; ADMIN/DEALER {error:false, account_code, token};
  // OTHER {} (the service spreads `true`). Failure always carries error: true.
  if (!result || typeof result !== "object" || result.error === true) {
    hit(failKey);
    return res.json({ error: true, message: "Entered OTP is invalid" });
  }
  clearHits(failKey);

  if (type === "OTHER") return res.json({ error: false, verified: true });

  if (result.error !== false || !result.token) throw new Error("unexpected ValidateOTP result");

  if (type === "USER") setReadableCookie(res, "auth_token", result.token);
  if (type === "ADMIN") setReadableCookie(res, "admin_token", result.token);

  const body = { error: false, token: result.token, advisor: !!result.advisor };
  if (result.account_code) body.account_code = result.account_code;
  return res.json(body);
});

// ---------------------------------------------------------------------------------------
// POST /access/sendotp/token   body { token }   (customer link token = encrypted account code)
// Emails an OTP to the account's email address.
// ---------------------------------------------------------------------------------------
// Link tokens are hex of whole AES blocks; odd lengths are refused because Buffer.from(hex)
// silently drops a trailing nibble, which would give 17 spellings of the same token.
function linkToken(value) {
  const t = str(value, 512);
  return t && t.length % 2 === 0 && HEX_RE.test(t) ? t : null;
}

const sendTokenOTP = handler("sendTokenOTP", async (req, res) => {
  const token = linkToken(fromBody(req, "token"));
  if (!token) return bad(res, "Invalid link");

  const failed = () => res.json({ error: true, message: "Could not send the OTP" });

  const ipKey = k("send:ip", clientIp(req));
  if (isLimited(ipKey, LIMITS.sendIp)) return tooMany(res);
  hit(ipKey);

  // The send limit is keyed by the account's email (shared with /access/sendotp), not by the
  // token text, so no spelling of the token can reset it.
  const { decrypt } = service("Crypt");
  const account_code = decrypt(token);
  if (!account_code) return failed();
  const GetAccountDetails = service("GetAccountDetails");
  const account = await GetAccountDetails(account_code);
  if (!account || account.error || !account.data || !account.data.email) return failed();

  const sendKey = k("send:email", account.data.email);
  if (isLimited(sendKey, LIMITS.send)) return tooMany(res);
  hit(sendKey);

  const { SendCustomerTokenOTP } = service("CustomerTokenLogin");
  const result = await SendCustomerTokenOTP(token);
  if (!result || typeof result !== "object" || result.error) return failed();
  return res.json({ error: false, status: "success" });
});

// ---------------------------------------------------------------------------------------
// POST /access/validateotp/token   body { token, otp }
// NOT wired to CustomerTokenLogin.ValidateCustomerTokenOTP: that service ignores the result
// of ValidateOTP and returns a JWT even for a wrong OTP. The same steps are done here in
// order, and the JWT (GetCredentials) is only requested after the OTP check passed.
// ---------------------------------------------------------------------------------------
const validateTokenOTP = handler("validateTokenOTP", async (req, res) => {
  const token = linkToken(fromBody(req, "token"));
  const otp = str(fromBody(req, "otp"), 8);
  if (!token) return bad(res, "Invalid link");
  if (!otp || !OTP_RE.test(otp)) return bad(res, "Please enter a valid OTP");

  const invalid = () => res.json({ error: true, message: "Entered OTP is invalid" });

  const { decrypt } = service("Crypt");
  const account_code = decrypt(token);
  if (!account_code) return invalid();

  const GetAccountDetails = service("GetAccountDetails");
  const account = await GetAccountDetails(account_code);
  if (!account || account.error || !account.data || !account.data.email) return invalid();

  const failKey = k("otp:email", account.data.email);
  if (isLimited(failKey, LIMITS.otpFail)) return tooMany(res);

  const ValidateOTP = service("ValidateOTP");
  const check = await ValidateOTP(account.data.email, otp, "USER");
  if (!check || check.error !== false) {
    hit(failKey);
    return invalid();
  }
  clearHits(failKey);

  const GetCredentials = service("GetCredentials");
  const cred = await GetCredentials(account.data.account_code);
  if (!cred || cred.error || !cred.token) throw new Error("GetCredentials failed");

  customerSession(res, cred.token, cred.user_role);
  return res.json({
    error: false,
    token: cred.token,
    advisor: !!cred.advisor,
    user_role: cred.user_role,
    name: cred.name,
    account_code: cred.account_code,
  });
});

// ---------------------------------------------------------------------------------------
// GET /access/accounts?auth_token=   [EmailAuth -> req.email]
// Accounts registered with the verified email.
// ---------------------------------------------------------------------------------------
const ACCOUNT_FIELDS = [
  "account_code",
  "name",
  "email",
  "mobile",
  "pan",
  "user_role",
  "status",
  "super_user_code",
  "role_name",
  "role_type",
  "role_access",
  "color",
];

const accounts = handler("accounts", async (req, res) => {
  if (!req.email || typeof req.email !== "string") {
    return res.status(401).json({ error: true, message: "Unauthorized" });
  }
  const GetAccounts = service("GetAccounts");
  const result = await GetAccounts(req.email);
  if (!result || result.error) return res.json({ error: true, message: "Could not load accounts" });
  // GetAccounts selects T1.*; only known columns are passed on, so a column added to
  // swiftfolios_accounts later (or present only in production) is not exposed by default.
  const data = (Array.isArray(result.data) ? result.data : []).map((row) => {
    const out = {};
    for (const key of ACCOUNT_FIELDS) if (row && row[key] !== undefined) out[key] = row[key];
    return out;
  });
  return res.json({ error: false, data });
});

// ---------------------------------------------------------------------------------------
// GET /access/credentials?auth_token=&account_code=   [EmailAuth -> req.email]
// Issues the customer JWT for one of the accounts linked to the verified email. The
// account_code must belong to that email, otherwise any email-OTP holder could get a token
// for any account.
// ---------------------------------------------------------------------------------------
const credentials = handler("credentials", async (req, res) => {
  if (!req.email || typeof req.email !== "string") {
    return res.status(401).json({ error: true, message: "Unauthorized" });
  }
  const account_code = str((req.query || {}).account_code, 64);
  if (!account_code) return bad(res, "Invalid account");

  const GetAccounts = service("GetAccounts");
  const linked = await GetAccounts(req.email);
  if (!linked || linked.error) return res.json({ error: true, message: "Could not load accounts" });

  const owns = Array.isArray(linked.data) && linked.data.some((a) => a && a.account_code === account_code);
  if (!owns) return res.status(403).json({ error: true, message: "This account is not linked to your email" });

  const GetCredentials = service("GetCredentials");
  const cred = await GetCredentials(account_code);
  if (!cred || cred.error || !cred.token) return res.json({ error: true, message: "Could not sign in to this account" });

  customerSession(res, cred.token, cred.user_role);
  return res.json({
    error: false,
    token: cred.token,
    advisor: !!cred.advisor,
    user_role: cred.user_role,
    name: cred.name,
    account_code: cred.account_code,
  });
});

// ---------------------------------------------------------------------------------------
// GET /access/checkadmin?token=   [AdminAuth -> req.account_code]
// AdminAuth only checks the JWT signature (any customer token passes it), so this handler
// also checks that the token's account is in swiftfolios_admin_accounts.
// AdminAuth prefers the "token" cookie over ?token=; when a customer is also logged in on the
// same browser, the admin token in the query is verified here as well.
// ---------------------------------------------------------------------------------------
async function isAdminAccount(code) {
  if (!code || typeof code !== "string" || code.length > 64) return false;
  const rows = await ExecuteQuery(
    "SELECT account_code FROM swiftfolios_admin_accounts WHERE account_code = ? LIMIT 1",
    [code]
  );
  return Array.isArray(rows) && rows.length > 0;
}

function verifiedTokenId(token) {
  if (!token || typeof token !== "string" || token.length > 2048 || !process.env.JWT_SECRET) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    return decoded && typeof decoded.id === "string" ? decoded.id : null;
  } catch (err) {
    return null;
  }
}

const checkAdmin = handler("checkAdmin", async (req, res) => {
  if (await isAdminAccount(req.account_code)) return res.json({ error: false, admin: true });

  const queryToken = typeof (req.query || {}).token === "string" ? req.query.token : null;
  if (queryToken && queryToken !== (req.cookies && req.cookies.token)) {
    const id = verifiedTokenId(queryToken);
    if (id && (await isAdminAccount(id))) return res.json({ error: false, admin: true });
  }

  return res.status(403).json({ error: true, message: "Unauthorized" });
});

// ---------------------------------------------------------------------------------------
// POST /access/logout   [UserAuth -> req.account_code]
// Clears the app-login flag and the session cookies. The JWT itself stays valid until it
// expires (8h): there is no server-side token revocation.
// ---------------------------------------------------------------------------------------
const LOGOUT_COOKIES = ["token", "role", "auth_token", "advisor", "app"];

const logout = handler("logout", async (req, res) => {
  const { CustomerLogout } = service("AppController");
  let failed = false;
  try {
    const result = await CustomerLogout(req.account_code);
    failed = !result || !!result.error;
  } finally {
    for (const name of LOGOUT_COOKIES) clearCookie(res, name);
  }
  if (failed) return res.json({ error: true, message: "Could not complete logout" });
  return res.json({ error: false });
});

// ---------------------------------------------------------------------------------------
// POST /access/reset/validate   body { customer_id, pan }
// Checks customer ID + PAN and sends a mobile OTP.
// ---------------------------------------------------------------------------------------
const resetValidate = handler("resetValidate", async (req, res) => {
  const customer_id = customerId(fromBody(req, "customer_id"));
  const panRaw = str(fromBody(req, "pan"), 10);
  const pan = panRaw ? panRaw.toUpperCase() : null;
  if (!customer_id) return bad(res, "Please enter valid customer ID");
  if (!pan || !PAN_RE.test(pan)) return bad(res, "Please enter valid PAN");

  const failKey = k("reset", customer_id);
  const sendKey = k("send:customer", customer_id);
  if (isLimited(failKey, LIMITS.resetFail) || isLimited(sendKey, LIMITS.send)) return tooMany(res);

  const { ValidateCustomerDetails } = service("ResetPassword");
  const result = await ValidateCustomerDetails(customer_id, pan);
  if (!result || typeof result !== "object") throw new Error("unexpected ValidateCustomerDetails result");

  if (result.error && result.message) {
    // Unknown customer ID or wrong PAN: one message for both.
    hit(failKey);
    return res.json({ error: true, message: "Customer ID and PAN do not match" });
  }

  clearHits(failKey);
  hit(sendKey);
  if (result.error) return res.json({ error: true, message: "Could not send the OTP. Please try again later." });
  return res.json({ error: false, type: result.type });
});

// ---------------------------------------------------------------------------------------
// POST /access/reset/otp   body { customer_id, otp }
// Only says whether the OTP is right. It hands out no proof for the next step.
// ---------------------------------------------------------------------------------------
const resetOTP = handler("resetOTP", async (req, res) => {
  const customer_id = customerId(fromBody(req, "customer_id"));
  const otp = str(fromBody(req, "otp"), 8);
  if (!customer_id || !otp || !OTP_RE.test(otp)) return bad(res, "Please enter valid OTP");

  const invalid = () => res.json({ error: true, message: "Please enter valid OTP" });

  const customerKey = k("otp:customer", customer_id);
  if (isLimited(customerKey, LIMITS.otpFail)) return tooMany(res);

  const { account, keys } = await mobileOtpKeys(customer_id);
  if (!account) {
    hit(customerKey);
    return invalid();
  }
  if (keys.some((key) => isLimited(key, LIMITS.otpFail))) return tooMany(res);

  const { ValidateResetOTP } = service("ResetPassword");
  const result = await ValidateResetOTP(customer_id, otp);
  if (!result || result.error !== false) {
    hit(customerKey);
    keys.forEach(hit);
    return invalid();
  }
  clearHits(customerKey);
  keys.forEach(clearHits);
  return res.json({ error: false });
});

// ---------------------------------------------------------------------------------------
// POST /access/reset/password   body { customer_id, password }
// Gap: ResetPassword.ResetCustomerPassword was lost. When it is rebuilt, this route must not
// trust customer_id alone: it needs proof that /access/reset/otp passed for that customer
// (e.g. a short-lived signed reset token returned by resetOTP).
// ---------------------------------------------------------------------------------------
const resetPassword = handler("resetPassword", async (req, res) => {
  return sendNotRecovered(res, "ResetCustomerPassword");
});

// ---------------------------------------------------------------------------------------
// POST /access/signup/validateotp   body { type: "email" | "number", value, otp }
// ---------------------------------------------------------------------------------------
const SIGNUP_OTP_MESSAGES = ["Enter Valid Email", "Enter Valid MobileNumber", "OTP should be 6 length", "OTP is incorrect"];

const signupValidateOTP = handler("signupValidateOTP", async (req, res) => {
  const type = str(fromBody(req, "type"), 8);
  const otp = str(fromBody(req, "otp"), 8);
  if (type !== "email" && type !== "number") return bad(res, "Invalid type");

  const value = type === "email" ? email(fromBody(req, "value")) : str(fromBody(req, "value"), 10);
  if (!value || (type === "number" && !MOBILE_RE.test(value))) {
    return bad(res, type === "email" ? "Enter Valid Email" : "Enter Valid MobileNumber");
  }
  if (!otp || !/^\d{6}$/.test(otp)) return bad(res, "OTP should be 6 length");

  const failKey = type === "email" ? k("otp:email", value) : k("otp:mobile", mobileKey(value));
  if (isLimited(failKey, LIMITS.otpFail)) return tooMany(res);

  const SignupValidateOTP = service("SignupValidateOTP");
  const result = await SignupValidateOTP(type, value, otp);
  if (!result || result.error !== false) {
    hit(failKey);
    const message = result && SIGNUP_OTP_MESSAGES.includes(result.message) ? result.message : "OTP is incorrect";
    return res.json({ error: true, message });
  }
  clearHits(failKey);
  markVerified(type, value);
  return res.json({ error: false, message: "OTP Valid" });
});

// ---------------------------------------------------------------------------------------
// POST /access/signup/validatepan   body { type: "pan", value }
// Gap: SignupValidation was lost.
// ---------------------------------------------------------------------------------------
const signupValidatePAN = handler("signupValidatePAN", async (req, res) => {
  return sendNotRecovered(res, "SignupValidation");
});

// ---------------------------------------------------------------------------------------
// GET /access/signup/getpan?pan=
// Kept off on purpose. GetPanDetails survives, but it is a paid third-party lookup that
// returns the PAN holder's name and address. In the web app it runs only after
// /access/signup/validatepan, whose service (SignupValidation) was lost. Wiring it alone
// would give anyone an unauthenticated PAN -> name/address lookup.
// ---------------------------------------------------------------------------------------
const signupGetPAN = handler("signupGetPAN", async (req, res) => {
  return sendNotRecovered(res, "SignupValidation (required before GetPanDetails)");
});

// ---------------------------------------------------------------------------------------
// POST /access/signup/account   JSON body { pan, name, email, mobile, address?, aadhaar? }
// Creates a pending signup (user_accounts, status "Pending") and emails a confirmation.
// Only accepted when this server verified the email and mobile OTPs via
// /access/signup/validateotp in the last 30 minutes. Images are not accepted: the service
// stores none (its upload code is commented out) and no multipart parser is mounted.
// ---------------------------------------------------------------------------------------
const ADDRESS_KEYS = ["address_line_1", "address_line_2", "address_line_3", "city", "state", "country", "pincode", "full"];

function cleanAddress(address) {
  if (address === undefined || address === null) return null;
  if (typeof address !== "object" || Array.isArray(address)) return undefined;
  const out = {};
  for (const key of ADDRESS_KEYS) {
    const v = address[key];
    if (v === undefined || v === null || v === "") continue;
    const s = str(v, 512);
    if (!s) return undefined;
    out[key] = s;
  }
  return out;
}

const signupAccount = handler("signupAccount", async (req, res) => {
  const panRaw = str(fromBody(req, "pan"), 10);
  const pan = panRaw ? panRaw.toUpperCase() : null;
  const nameRaw = str(fromBody(req, "name"), 255);
  // Goes into the confirmation email (escaped there) and the admin signup list.
  const name = nameRaw && !/[\u0000-\u001f\u007f<>]/.test(nameRaw) ? nameRaw : null;
  const mail = email(fromBody(req, "email"));
  const mobile = str(fromBody(req, "mobile"), 10);
  const aadhaarRaw = fromBody(req, "aadhaar");
  const aadhaar = aadhaarRaw === undefined || aadhaarRaw === null || aadhaarRaw === "" ? null : str(aadhaarRaw, 12);
  const address = cleanAddress(fromBody(req, "address"));

  if (!pan || !PAN_RE.test(pan)) return bad(res, "Please enter valid PAN number");
  if (!name) return bad(res, "Please enter your name");
  if (!mail) return bad(res, "Enter Valid Email");
  if (!mobile || !MOBILE_RE.test(mobile)) return bad(res, "Enter Valid MobileNumber");
  if (aadhaarRaw !== undefined && aadhaarRaw !== null && aadhaarRaw !== "" && (!aadhaar || !/^\d{12}$/.test(aadhaar))) {
    return bad(res, "Please enter valid Aadhaar Number");
  }
  if (address === undefined) return bad(res, "Invalid address");

  if (!isVerified("email", mail) || !isVerified("number", mobile)) {
    return res.status(403).json({ error: true, message: "Please verify your email and mobile number first" });
  }

  const SignupAccount = service("SignupAccount");
  const result = await SignupAccount({
    pan,
    email: mail,
    mobile,
    name,
    address: address || undefined,
    aadhaar,
    pan_image: null,
    aadhaar_image: null,
    bank_image: null,
  });

  if (!result || result.error) return res.json({ error: true, message: "Something went wrong" });

  verifiedSignup.delete(k("email", mail));
  verifiedSignup.delete(k("number", mobile));
  return res.json({ error: false, message: result.message || "User account created successfully." });
});

// ---------------------------------------------------------------------------------------
// GET /checktoken?token=&advisor=   [UserAuth]
// UserAuth already verified the JWT and the account; reaching here means the session is valid.
// ---------------------------------------------------------------------------------------
const checkToken = handler("checkToken", async (req, res) => {
  return res.json({ error: false });
});

// ---------------------------------------------------------------------------------------
// GET /getuserinfo?token=   [UserAuth -> req.account_code, req.user_role, req.user_role_type]
// The consumer (Header) was lost, so the exact fields it read are unknown; this returns the
// account row from GetSwiftAccount (as /clientinfo/swift does) plus role_type, without the
// customer link token.
// ---------------------------------------------------------------------------------------
const getUserInfo = handler("getUserInfo", async (req, res) => {
  const GetSwiftAccount = service("GetSwiftAccount");
  const result = await GetSwiftAccount(req.account_code);
  if (!result || result.error || !result.data) return res.json({ error: true, message: "Account not found" });

  const { customer_token, ...info } = result.data; // eslint-disable-line no-unused-vars
  return res.json({ error: false, data: { ...info, role_type: req.user_role_type || "OTHER" } });
});

module.exports = {
  login,
  validateCustomerOTP,
  sendOTP,
  validateOTP,
  sendTokenOTP,
  validateTokenOTP,
  accounts,
  credentials,
  checkAdmin,
  logout,
  resetValidate,
  resetOTP,
  resetPassword,
  signupValidateOTP,
  signupValidatePAN,
  signupGetPAN,
  signupAccount,
  checkToken,
  getUserInfo,
};
