const ClientInfo = require("express").Router();
const { notRecovered, sendNotRecovered } = require("../../exports/NotRecovered");
const UserAuth = require("../Auth/UserAuth");
const GetCashPosition = require("./GetCashPosition");
const GetStockQunatity = require("./GetStockQuantity");
const GetUserCredentials = require("./GetUserCredentials");
const GetUserPortfolio = require("./GetUserPortfolio");
const GetClientDetails = require("./GetClientDetails");
const { GetIndices } = require("./GetIndices");
const GetUserToken = require("./GetUserToken");
const {
  ClientHoldings,
  ClientFunds,
  ClientOBPending,
  ClientOBCompleted,
  ClientTrades,
  ClientLivePosition,
  ClientHistoricalPosition,
  ClientOrderHistory,
} = require("./ClientAPI");
const GetAccountDetails = require("./GetAccountDetails");
const GetSwiftAccount = require("./GetSwiftAccount");
const GetFinancialYears = require("./GetFinancialYears");
const GetSuperUserData = require("./GetSuperUserData");
const GetCustomerData = require("./GetCustomerData");
const GetSuperUserStats = require("./GetSuperUserStats");
const GetUserNotifications = require("./GetUserNotifications");
const GetMACustomers = require("../Portfolios/controller/GetMACustomers");
const { GetClientActivation, GenerateClientActivation } = require("./ClientActivation");

// TODO(recovery): GetBrokers was lost. The only function with this name
// (api/Orders/controller/ManagedOrders.js) is not exported, so the source is unknown.
async function GetBrokers(account_code) { notRecovered("GetBrokers"); }

// Several helpers below lost lines and can leave a promise unsettled on some paths.
// sendResult() answers the request either way: the helper's JSON, or a 504 JSON error
// after HANDLER_TIMEOUT_MS. Rejections still reach the app error handler (500/501 JSON).
const HANDLER_TIMEOUT_MS = 20000;
const TIMED_OUT = Symbol("timed out");

function settleWithin(promise, ms = HANDLER_TIMEOUT_MS) {
  let timer;
  return Promise.race([
    Promise.resolve(promise),
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(TIMED_OUT), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function sendResult(res, promise) {
  const data = await settleWithin(promise);
  if (res.headersSent) return;
  if (data === TIMED_OUT) {
    res.status(504).json({ error: true, message: "Request timed out" });
    return;
  }
  res.json(data);
}

// Runs UserAuth inside a handler. Resolves true when the token is valid (req.account_code,
// req.user_role_type and req.super_user_code are then set), false otherwise. On failure
// UserAuth has normally answered the request already.
function runUserAuth(req, res) {
  return new Promise((resolve) => {
    const onFinish = () => resolve(false);
    res.once("finish", onFinish);
    Promise.resolve()
      .then(() =>
        UserAuth(req, res, () => {
          res.removeListener("finish", onFinish);
          resolve(true);
        })
      )
      .catch(() => {
        res.removeListener("finish", onFinish);
        resolve(false);
      });
  });
}

// Routes that take ?account_code= are mounted without auth middleware (the web app puts
// the account code in the query). An account code alone must not unlock a customer's
// data, so the caller has to be logged in and allowed to see that account: their own
// account, or (broker staff) a customer under their super user.
// Answers the request itself and resolves null when access is not allowed.
async function ResolveAuthorizedAccount(req, res) {
  const ok = await settleWithin(runUserAuth(req, res));
  if (ok !== true) {
    if (!res.headersSent) res.json({ error: true, message: "Unauthorized" });
    return null;
  }

  const requested = req.query.account_code;
  if (requested === undefined || requested === "" || requested === req.account_code) {
    return req.account_code;
  }

  if (typeof requested === "string" && req.user_role_type === "BROKER") {
    const target = await GetAccountDetails(requested);
    const owner = !target.error && target.data ? target.data.super_user_code : null;
    if (owner && (owner === req.super_user_code || owner === req.account_code)) {
      return requested;
    }
  }

  if (!res.headersSent) res.json({ error: true, message: "Unauthorized" });
  return null;
}

async function getCashPosition(req, res) {
  const account_code = await ResolveAuthorizedAccount(req, res);
  if (!account_code) return;

  const cashpos = await settleWithin(GetCashPosition(account_code));
  if (res.headersSent) return;
  if (cashpos === TIMED_OUT) {
    res.status(504).json({ error: true, message: "Request timed out" });
  } else if (cashpos && !cashpos.error) {
    res.json(cashpos);
  } else {
    res.json({
      error: true,
    });
  }
}

async function getQuantity(req, res) {
  const isin = req.query.isin;
  if (typeof isin !== "string" || isin === "") {
    res.json({ error: true });
    return;
  }

  const account_code = await ResolveAuthorizedAccount(req, res);
  if (!account_code) return;

  GetStockQunatity(account_code, isin)
    .then((response) => {
      if (res.headersSent) return;
      if (!response.error) {
        res.json({
          error: false,
          quantity: response.quantity,
        });
      } else {
        res.json({
          error: true,
        });
      }
    })
    .catch((err) => {
      if (res.headersSent) return;
      res.json({
        error: true,
      });
    });
}

async function getPortfolio(req, res) {
  const advisorpan = req.query.advisor || "";
  const account_code = req.query.account_code;

  const data = await GetUserCredentials(account_code);

  if (!data.error) {
    const userid = data.userrecord["trading_code"];
    GetUserPortfolio(account_code, advisorpan)
      .then((response) => {
        if (!response.error) {
          res.json({
            error: false,
            portfolio: response.portfolio,
          });
        } else {
          res.json({
            error: true,
          });
        }
      })
      .catch((err) => {
        res.json({
          error: true,
        });
      });
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClient(req, res) {
  const account_code = req.query.account_code;
  const data = await GetClientDetails(account_code);
  if (data) {
    res.json({
      error: false,
      data,
    });
  } else {
    res.json({
      error: true,
    });
  }
}

async function getIndices(req, res) {
  const account_code = req.account_code;
  await sendResult(res, GetIndices(account_code));
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   The helper GetPortfolioValue was lost entirely, and this handler uses
   `account_code`, which is never defined in the surviving code.
async function getInvestments(req, res) {
  const pan = req.query.pan;
  const data = await GetUserCredentials(pan);
  if (!data.error) {
    const userid = data.userrecord["UserID"];
    GetUserPortfolio(account_code)
      .then(async (response) => {
        if (!response.error) {
          const portfolios = response.portfolio;
          let total_investments = 0;
          let total_returns = 0;

          const promises = portfolios.map(async (portfolio) => {
            const data = await GetPortfolioValue(portfolio, userid);
            total_investments += parseFloat(data.sum.costValueSum);
            total_returns += parseFloat(data.sum.currentValueSum);

            return true;
          });

          // portfolios.map(async (portfolio) => {

          // });

          await Promise.all(promises);

          res.json({
            error: false,
            investments: {
              pan: pan,
              total_investments: total_investments,
              total_returns: total_returns,
            },
          });
        } else {
          res.json({
            error: true,
          });
        }
      })
      .catch((err) => {
        res.json({
          error: true,
        });
      });
  } else {
    res.json({
      error: true,
    });
  }
}
*/
async function getInvestments(req, res) { return sendNotRecovered(res, "getInvestments"); }

async function getClientToken(req, res) {
  const client_id = req.query.clientid;
  const data = await GetUserToken(client_id);
  res.json(data);
}

async function getClientHoldings(req, res) {
  const clientid = req.query.clientid;
  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    const holding = await ClientHoldings(clientid, token);
    if (!holding.error) {
      res.json({
        error: false,
        holding: holding.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClientFunds(req, res) {
  const clientid = req.query.clientid;
  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    const funds = await ClientFunds(clientid, token);
    if (!funds.error) {
      res.json({
        error: false,
        funds: funds.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClientOrders(req, res) {
  const clientid = req.query.clientid;
  const type = req.query.type ? req.query.type : "completed";

  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    let orders;

    if (type.toLowerCase() === "pending") {
      orders = await ClientOBPending(clientid, token);
    } else {
      orders = await ClientOBCompleted(clientid, token);
    }

    if (!orders.error) {
      res.json({
        error: false,
        orders: orders.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClientTrades(req, res) {
  const clientid = req.query.clientid;

  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    const trades = await ClientTrades(clientid, token);
    if (!trades.error) {
      res.json({
        error: false,
        trades: trades.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClientPositions(req, res) {
  const clientid = req.query.clientid;
  const type = req.query.type ? req.query.type : "live";
  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    let position;

    if (type.toLowerCase() === "live") {
      position = await ClientLivePosition(clientid, token);
    } else {
      position = await ClientHistoricalPosition(clientid, token);
    }

    if (!position.error) {
      res.json({
        error: false,
        position: position.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getClientOrderHistory(req, res) {
  const clientid = req.query.clientid;
  const omsid = req.query.omsid;
  const data = await GetUserToken(clientid);

  if (!data.error) {
    const token = data.userrecord["Token"];

    const history = await ClientOrderHistory(clientid, token, omsid);

    if (!history.error) {
      res.json({
        error: false,
        history: history.data,
      });
    } else {
      res.json({
        error: true,
      });
    }
  } else {
    res.json({
      error: true,
    });
  }
}

async function getAccount(req, res) {
  // Returns PAN, mobile and e-mail: only for an account the caller may see.
  const account_code = await ResolveAuthorizedAccount(req, res);
  if (!account_code) return;
  await sendResult(res, GetAccountDetails(account_code));
}

async function getSwift(req, res) {
  const account_code = req.account_code;
  await sendResult(res, GetSwiftAccount(account_code));
}

async function getFYearsHandler(req, res) {
  const {
    client_type = "customer",
    portfolio_id = false,
    account_code = false,
  } = req.query;
  await sendResult(res, GetFinancialYears(client_type, portfolio_id, account_code));
}

async function getClientBrokers(req, res) {
  const { account_code = false } = req.query;
  if (!account_code) {
    res.json({
      error: true,
    });
  } else {
    // GetBrokers (the core of this route) was lost. When it is rebuilt, check access
    // with ResolveAuthorizedAccount before returning a customer's brokers.
    sendNotRecovered(res, "GetBrokers");
  }
}

async function getSuperUser(req, res) {
  // Broker staff only: for a customer, req.super_user_code is their broker's code, and
  // the super user data lists every customer under that broker.
  if (req.user_role_type !== "BROKER") {
    res.json({
      error: true,
    });
    return;
  }
  const account_code = req.super_user_code;
  await sendResult(res, GetSuperUserData(account_code));
}

async function getCustomer(req, res) {
  const account_code = req.account_code;
  await sendResult(res, GetCustomerData(account_code));
}

async function getStats(req, res) {
  const { account_code, user_role_type, user_role } = req;

  if (user_role_type === "BROKER" && user_role === "SU") {
    const data = await GetSuperUserStats(account_code);
    res.json(data);
  } else {
    res.json({
      error: true,
    });
  }
}

// GetUserNotifications matches e-mails with `toAddress REGEXP <pan>` (customer) or
// `<pan1>|<pan2>|...` (broker). An empty PAN (the column is nullable) makes the pattern
// match every row, so one PAN-less account would expose all customers' e-mails. Only call
// it when every PAN that goes into the pattern is a plain alphanumeric token.
const SAFE_PAN = /^[A-Za-z0-9]{1,20}$/;

async function NotificationPansAreSafe(user_role_type, user_code) {
  if (user_role_type === "CUSTOMER") {
    const account = await GetSwiftAccount(user_code);
    return !account.error && !!account.data && SAFE_PAN.test(String(account.data.pan || ""));
  }
  const list = await GetMACustomers(user_code);
  if (list.error || !Array.isArray(list.customers)) return false;
  return list.customers.every((c) => SAFE_PAN.test(String(c.pan || "")));
}

async function getNotifications(req, res) {
  const { account_code, user_role_type, super_user_code } = req;
  const user_code =
    user_role_type === "BROKER" ? super_user_code : account_code;

  const safe = await settleWithin(NotificationPansAreSafe(user_role_type, user_code));
  if (res.headersSent) return;
  if (safe === TIMED_OUT) {
    res.status(504).json({ error: true, message: "Request timed out" });
    return;
  }
  if (safe !== true) {
    res.json({ error: true });
    return;
  }
  await sendResult(res, GetUserNotifications(user_role_type, user_code));
}

// Vertical names are short lowercase keys ("equity", "mutual_funds").
function isValidVertical(vertical) {
  return typeof vertical === "string" && /^[a-z_]{1,32}$/.test(vertical);
}

async function getActivation(req, res) {
  const account_code = req.account_code;
  const vertical = req.query.vertical;
  if (!isValidVertical(vertical)) {
    res.json({
      error: true,
    });
    return;
  }
  await sendResult(res, GetClientActivation(account_code, vertical));
}

async function generateActivation(req, res) {
  const account_code = req.account_code;
  const vertical = req.body ? req.body.vertical : undefined;
  if (!isValidVertical(vertical)) {
    res.json({
      error: true,
    });
    return;
  }
  await sendResult(res, GenerateClientActivation(account_code, vertical));
}

// TODO(recovery): the route table for this router (ClientInfo.get/post(...) lines,
// paths and auth middleware) was lost. The handlers above are intact but are not
// mounted until the routes are rebuilt.

exports.ClientInfo = ClientInfo;

// Handlers the main router (router/index.js) wires by name. The ClientInfo router export
// above stays as it was.
exports.getCustomer = getCustomer;
exports.getSuperUser = getSuperUser;
exports.getAccount = getAccount;
exports.getActivation = getActivation;
exports.generateActivation = generateActivation;
exports.getClientBrokers = getClientBrokers;
exports.getCashPosition = getCashPosition;
exports.getFYearsHandler = getFYearsHandler;
exports.getIndices = getIndices;
exports.getNotifications = getNotifications;
exports.getQuantity = getQuantity;
exports.getSwift = getSwift;
