const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const findLatestClose = require("../../Common/findLatestClose");
const GetScripDetails = require("../../Common/GetScripDetails");

async function GetDistinctOrderID(user_role_type = "BROKER", account_code) {
  return new Promise((resolve, reject) => {
    let sql = "";

    if (user_role_type === "BROKER") {
      sql = `SELECT DISTINCT(userOrderID) AS id FROM order_book WHERE intermediaryCode = ${sqlEsc(account_code)} AND Date>=${sqlEsc(moment().format(
        "YYYY-MM-DD"
      ))} AND Status NOT IN('Complete','Cancelled')`;
    } else {
      sql = `SELECT DISTINCT(userOrderID) AS id FROM order_book WHERE accountCode = ${sqlEsc(account_code)} AND Date>=${sqlEsc(moment().format(
        "YYYY-MM-DD"
      ))} AND Status NOT IN('Complete','Cancelled')`;
    }

    conn.query(sql, (err, result) => {
      if (!err) {
        resolve({
          error: false,
          ids: JSON.parse(JSON.stringify(result)),
        });
      } else {
        resolve({
          error: true,
        });
      }
    });
  });
}

async function GetTradesByID(
  user_role_type = "BROKER",
  account_code,
  user_order_id,
  type = "trades"
) { notRecovered("GetTradesByID"); }

async function GetOrderInfo(user_role_type, account_code, user_order_id) { notRecovered("GetOrderInfo"); }

async function GetBrokers(account_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT broker,IFNULL(cpcode,'') AS cpcode,trading_code FROM broker_config WHERE account_code=${sqlEsc(account_code)}`;
    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        let brokers = JSON.parse(JSON.stringify(result));
        brokers = brokers.map((b) => {
          return {
            broker: b.broker,
            cpcode: b.cpcode,
            trading_code: b.trading_code,
          };
        });
        resolve(brokers);
      } else {
        resolve({
          error: true,
        });
      }
    });
  });
}

async function AddStockClose(data) {
  return new Promise(async (resolve, reject) => {
    const isin_array = data.map((d) => {
      return d.isin;
    });

    const { close, stockCode, exchange } = await findLatestClose(
      isin_array,
      conn
    );

    stockCode.map(async (s, index) => {
      data[index]["exchange"] = exchange[index];
      data[index]["close"] = close[index];
    });

    resolve(data);
  });
}

async function GetStockScrip(data) {
  return new Promise((resolve, reject) => {
    const promises = data.map(async (d) => {
      const scrip = await GetScripDetails(d["stockCode"]);
      return scrip;
    });

    Promise.all(promises).then((prom) => {
      prom.map((p, index) => {
        if (!p.error) {
          const stock = p.stock;
          data[index]["series"] = stock["series"];
          data[index]["instrument_token"] = stock["instrument_token"];
          data[index]["symbol"] = stock["symbol"];
        }
      });
      resolve(data);
    });
  });
}

async function GetHistory(user_role_type, account_code) {
  return new Promise((resolve, reject) => {
    let sql = "";
    if (user_role_type === "BROKER") {
      sql = `SELECT T2.name AS customer_name,T1.* FROM order_book AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.accountCode = T2.account_code WHERE intermediaryCode=${sqlEsc(account_code)} ORDER By Date DESC`;
    } else {
      sql = `SELECT T2.name AS customer_name,T1.* FROM order_book AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.accountCode = T2.account_code WHERE accountCode=${sqlEsc(account_code)} ORDER By Date DESC`;
    }

    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        resolve(JSON.parse(JSON.stringify(result)));
      } else {
        resolve([]);
      }
    });
  });
}

async function AppendExtraInfo(user_role, data, account_code) {
  data = await AddOrderValidity(data, user_role, account_code);
  data = await AddStockClose(data);
  data = await GetStockScrip(data);

  data = data.map((d) => {
    return {
      ...d,
      order_info: d["order_info"] ? JSON.parse(d["order_info"]) : false,
      algo_type: d["algo_type"] ? d["algo_type"] : false,
    };
  });
  return data;
}

async function GetTradeInfo(account_code, user_role_type, order_id) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT T1.*,COALESCE(T2.order_info, JSON_ARRAY()) AS order_info,COALESCE(T2.order_type, 'MARKET') AS algo_type FROM order_book AS T1 LEFT JOIN order_config AS T2 ON T1.tradeOrderID = T2.order_id WHERE T1.tradeOrderID=${sqlEsc(order_id)}`;
    conn.query(sql, async (err, result) => {
      if (err || result.length == 0) {
        resolve({ error: true });
      } else {
        result = await AppendExtraInfo(user_role_type, result, account_code);
        resolve({
          error: false,
          data: result[0],
        });
      }
    });
  });
}

async function AddOrderValidity(data, user_role, account_code) { notRecovered("AddOrderValidity"); }
function GetDBAPI(account_code) {
    return new Promise(async (resolve, reject) => {
      const sql = `SELECT T1.stockCode AS symbol,SUM(IF(T1.Side='Buy',T1.Quantity,-1*T1.Quantity)) AS db_qty, IFNULL(T2.quantity,0) AS api_qty FROM order_book AS T1 
    LEFT JOIN managed_holdings AS T2 ON T1.stockCode = T2.symbol AND T1.accountCode = T2.account_code
    WHERE T1.accountCode=${sqlEsc(account_code)} AND T1.Status='Complete' GROUP BY T1.stockCode HAVING db_qty > 0`;

      try {
        const data = await ExecuteQuery(sql);
        if (data && Array.isArray(data) && data.length > 0) {
          let db_api_data = {};
          data.forEach((d) => {
            db_api_data[d["symbol"]] = {
              ...d,
            };
          });
          resolve(db_api_data);
        } else {
          resolve(false);
        }
      } catch (e) {
        resolve(false);
      }
    });
  }

module.exports = { GetDistinctOrderID, GetTradesByID, GetTradeInfo, GetHistory };
