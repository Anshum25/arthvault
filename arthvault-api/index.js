//imports
const express = require("express");
require("express-async-errors"); // errors thrown/rejected in async route handlers reach errorHandler
const app = express();
const cors = require("cors");
var cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
  path: path.join(__dirname, ".env"),
});

const { conn } = require("./connection/index");
const routes = require("./router/index");
const {
  requestContext,
  errorHandler,
  NotRecoveredError,
} = require("./exports/NotRecovered");

const PORT = process.env.APP_PORT || 10000;

//middlewares & apis

app.use(cookieParser());
// Only our own frontends may make credentialed (cookie) requests.
// CORS_ORIGINS is a comma-separated list; it defaults to APP_URL.
const CORS_ORIGINS = (process.env.CORS_ORIGINS || process.env.APP_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || CORS_ORIGINS.includes(origin)),
    credentials: true,
  })
);

// Trust X-Forwarded-For only from proxies on this machine or private networks
// (e.g. nginx in front of the API). Override with TRUST_PROXY.
app.set("trust proxy", process.env.TRUST_PROXY || "loopback, linklocal, uniquelocal");
app.use(express.json({ limit: "50mb" }));
app.use(
  express.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 })
);

// conn.connect((err) => {
//     if (!err) {
//         console.log('connected');
//     }
//     else {
//         console.log('Not connected ', err);
//     }
// });

// Gap mode: lets notRecovered() stubs answer the current request with a 501.
app.use(requestContext);

// Safety net: a request nothing has answered in time gets a JSON 504 instead of hanging
// (e.g. a handler that lost its error path in recovery). Routes that are slow by design or
// move money get a longer limit. After the 504, a late reply from the handler is ignored
// instead of throwing "headers already sent" (which would crash the process).
const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS) || 20000;
const LONG_REQUEST_TIMEOUT_MS = Number(process.env.LONG_REQUEST_TIMEOUT_MS) || 120000;
const LONG_ROUTE_PREFIXES = ["/api/v1/crons/", "/api/v1/trades/upload", "/api/v1/order", "/api/v1/backoffice/", "/api/v1/private-smartapi/orders"];
app.use((req, res, next) => {
  const limit = LONG_ROUTE_PREFIXES.some((p) => req.path.startsWith(p)) ? LONG_REQUEST_TIMEOUT_MS : REQUEST_TIMEOUT_MS;
  const timer = setTimeout(() => {
    if (!res.headersSent) {
      res.status(504).json({ error: true, message: "The server did not respond in time" });
      res.setHeader = () => res;
      res.writeHead = () => res;
    }
  }, limit);
  res.on("finish", () => clearTimeout(timer));
  res.on("close", () => clearTimeout(timer));
  next();
});

app.use("/api/v1", routes);

// Gap mode: turns errors (including stubs hit in sync handlers) into JSON responses.
app.use(errorHandler);


// app.use(function(req, res) {
//     res.redirect('/api/v1');
// });

// Gap mode: a stub hit inside an async handler has already answered with 501;
// it must not take the whole server down. Anything else behaves as before.
// Other unhandled rejections (e.g. a failing query in a handler without .catch) are logged
// instead of crashing the process, so one broken endpoint cannot take the API down.
process.on("unhandledRejection", (err) => {
  if (err instanceof NotRecoveredError) return;
  console.error("[unhandledRejection]", err && (err.stack || err));
});

// A handler answering twice (e.g. inside a mysql callback) must not take the API down.
// Any other uncaught exception still ends the process, as Node does by default.
process.on("uncaughtException", (err) => {
  if (err && (err.code === "ERR_HTTP_HEADERS_SENT" || err instanceof NotRecoveredError)) {
    console.error("[uncaughtException ignored]", err.code || err.name);
    return;
  }
  console.error("[uncaughtException]", err && (err.stack || err));
  process.exit(1);
});

// [recovered] The listen call was lost; PORT above was declared for it.
app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});
