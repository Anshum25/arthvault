const sqlEsc = require("../../exports/SqlEscape");
const Common = require("express").Router();
const { conn } = require("../../connection/index");
const { getExchangeCode } = require("../../exports/MessageStructure");
const { INDEX_STOCKS } = require("../../exports/IndexStocks");
const GetStockDetails = require("./GetStockDetails");
const GetStockFromAPI = require("./GetStockFromAPI");
const GetStockConfig = require("./GetStockConfig");
const GetStockClose = require("./GetStockClose");
const GetScripInfo = require("./GetScripInfo");
const GetStockFromTradingSymbol = require("./GetStockFromTradingSymbol");
const { GetUserRoles } = require("./UserRoles");

// The stock helpers call the stock service and some of their paths never settle (lines
// lost in recovery). sendResult() answers the request either way: the helper's JSON, or a
// 504 JSON error after HANDLER_TIMEOUT_MS. Rejections reach the app error handler.
const HANDLER_TIMEOUT_MS = 20000;
const TIMED_OUT = Symbol("timed out");

async function sendResult(res, promise) {
  let timer;
  const data = await Promise.race([
    Promise.resolve(promise),
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(TIMED_OUT), HANDLER_TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timer));
  if (res.headersSent) return;
  if (data === TIMED_OUT) {
    res.status(504).json({ error: true, message: "Request timed out" });
    return;
  }
  res.json(data);
}

// Stock symbols / codes / index names (e.g. "RELIANCE", "M&M", "BAJAJ-AUTO", "500325",
// "NIFTY 50"). They end up in stock service URLs.
function isValidStockCode(code) {
  return typeof code === "string" && /^[A-Za-z0-9&._ -]{1,64}$/.test(code);
}

function GetStockFromISIN(req, res) {
  let isin = req.params.isin;
  // console.log(isin);

  conn.query(
    `SELECT T1.*,T2.company,T2.code,T2.symbol,T2.exchange,T2.trading_symbol AS filter FROM stock_list_master_reuters_screener_original as T1 
    JOIN master_security_list_NSE as T2 
    ON T2.symbol = T1.nse_code AND T1.ISIN=${sqlEsc(isin)}`,
    (error, result) => {
      if (!error && result.length > 0) {
        let row = result[0];
        res.send({
          error: false,
          message: "success",
          stock: {
            isin: row.ISIN,
            company: row.company,
            code: row.code,
            symbol: row.symbol,
            exchange: getExchangeCode(row.exchange),
            ric_code: row.ric_code,
            nse_code: row.nse_code,
            bse_code: row.bse_code,
            name: row.name,
            industry: row.reuters_industry,
          },
        });
      } else {
        res.send({
          error: true,
          message: error.message,
        });
      }
    }
  );
}

function GetStockFromSymbol(req, res) {
  let symbol = req.params.symbol;
  conn.query(
    `SELECT code,exchange_code FROM master_security_list_NSE WHERE symbol = ${sqlEsc(symbol)}
                    UNION
                SELECT code,exchange_code FROM master_security_list_BSE WHERE symbol= ${sqlEsc(symbol)} OR code=${sqlEsc(symbol)}`,
    (error, result) => {
      if (!error && result.length > 0) {
        let row = result[0];
        res.send({
          error: false,
          message: "success",
          stock: {
            code: row.code,
            exchange: row.exchange_code,
          },
        });
      } else {
        res.send({
          error: true,
        });
      }
    }
  );
}

async function GetStockDetailsHandler(req, res) {
  let symbol = req.params.symbol;
  if (!isValidStockCode(symbol)) {
    res.json({ error: true });
    return;
  }
  await sendResult(res, GetStockDetails(symbol));
}

function LatestPriceIndex(req, res) {
  const symbol = req.params.symbol;
  let close;
  conn.query(
    `SELECT * FROM IndexData_NSE_BSE WHERE Symbol = ${sqlEsc(symbol)} ORDER BY Date DESC LIMIT 5`,
    (err, result) => {
      if (!err) {
        let closearray = [];
        result.forEach((row) => {
          closearray.push(parseFloat(row["Close"]));
        });

        res.send({
          status: "success",
          close: closearray,
        });
      } else {
        res.send({
          status: "error",
        });
      }
    }
  );
}

async function SaveUserIndices(req, res) {
  async function DeleteIndices(account_code) {
    return new Promise((resolve, reject) => {
      const sql = `DELETE FROM frontend_user_indices WHERE account_code=${sqlEsc(account_code)}`;
      conn.query(sql, (err, result) => {
        if (err) {
          reject();
        } else {
          resolve();
        }
      });
    });
  }

  async function InsertIndices(account_code, dataarray) {
    const promises = dataarray.map((data) => {
      return new Promise((resolve, reject) => {
        let index = data.index;
        let order = data.order;

        const sql = `INSERT INTO frontend_user_indices VALUES(${sqlEsc(account_code)},${sqlEsc(index)},${sqlEsc(order)})`;

        conn.query(sql, (err, result) => {
          if (!err){
            resolve("success");
          }
          else{
            reject(err.message)
          }
        });
      });
    });

    return await Promise.all(promises)
      .then(() => {
        return true;
      })
      .catch(() => {
        return false;
      });
  }

  const account_code = req.account_code;
  const dataarray = req.body ? req.body.indexlist : undefined;

  // Check every item before the DELETE, so a bad item cannot wipe the saved list.
  // Items look like { index: "NIFTY 50", order: 1 } (frontend_user_indices: varchar(64), int).
  const validItem = (d) =>
    d !== null &&
    typeof d === "object" &&
    typeof d.index === "string" &&
    d.index.length > 0 &&
    d.index.length <= 64 &&
    (typeof d.order === "number" || typeof d.order === "string") &&
    /^\d{1,9}$/.test(String(d.order));

  if (
    !account_code ||
    !Array.isArray(dataarray) ||
    dataarray.length > 100 ||
    !dataarray.every(validItem)
  ) {
    res.json({
      status: "failure",
    });
    return;
  }

  try {
    await DeleteIndices(account_code);
    const inserted = await InsertIndices(account_code, dataarray);

    res.json({
      status: inserted ? "success" : "failure",
    });
  } catch (e) {
    res.json({
      status: "failure",
    });
  }
}

async function GetStockFromAPIHandler(req, res) {
  const token = req.params.token;
  const exchange = req.params.exchange;
  const data = await GetStockFromAPI(exchange, token);
  res.json(data);
}

async function GetStockConfigHandler(req, res) {
  const code = req.params.code;
  if (!isValidStockCode(code)) {
    res.json({ error: true });
    return;
  }
  await sendResult(res, GetStockConfig(code));
}

async function GetStockCloseHandler(req, res) {
  const { index, exchange, token } = req.query;
  const data = await GetStockClose(index, exchange, token);
  res.send(data);
}

async function GetScripInfoHandler(req, res) {
  const token = req.params.token;
  const exchange = req.params.exchange;
  // Both go into the stock service URL path/query unencoded: allow plain tokens only.
  if (!/^[A-Za-z0-9_]{1,16}$/.test(exchange) || !/^[A-Za-z0-9_-]{1,32}$/.test(token)) {
    res.json({ error: true });
    return;
  }
  await sendResult(res, GetScripInfo(exchange, token));
}

async function GetStockFromTradingSymbolHandler(req, res) {
  const trading_symbol = req.params.symbol;
  const data = await GetStockFromTradingSymbol(trading_symbol);
  res.json(data);
}

async function GetUserRolesHandler(req, res) {
  const roles = await GetUserRoles();
  res.json({
    error: false,
    roles: roles,
  });
}

async function GetAllIndices(req, res) {
  res.json({
    data: INDEX_STOCKS,
  });
}

// TODO(recovery): the route table for this router (Common.get/post(...) lines,
// paths and auth middleware) was lost. The handlers above are intact but are not
// mounted until the routes are rebuilt.

exports.Common = Common;

// Handlers the main router (router/index.js) wires by name. The Common router export
// above stays as it was.
exports.LatestPriceIndex = LatestPriceIndex;
exports.GetStockConfigHandler = GetStockConfigHandler;
exports.GetScripInfoHandler = GetScripInfoHandler;
exports.GetStockDetailsHandler = GetStockDetailsHandler;
exports.GetAllIndices = GetAllIndices;
exports.SaveUserIndices = SaveUserIndices;
