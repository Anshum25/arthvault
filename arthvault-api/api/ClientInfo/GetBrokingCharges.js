const sqlEsc = require("../../exports/SqlEscape");
const { notRecovered } = require("../../exports/NotRecovered");
const { conn } = require("../../connection/index");

async function GetBrokingCharges(account_code,symbol,side,quantity,avg_price) { notRecovered("GetBrokingCharges"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetClientCharges(account_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM broker_config WHERE account_code=${sqlEsc(account_code)} LIMIT 1`;
    conn.query(sql, (err, result) => {
      if (!err && result.length == 1) {
        resolve(result[0]);
      } else {
        resolve(false);
      }
    });
  });
}

async function GetIsETF(symbol) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM etf_stocks WHERE symbol=${sqlEsc(symbol)}`;
    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
  });
}

async function GetTurnoverTax(exchange, series) {
  if (exchange === "NSE") {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM turnover_tax_rates WHERE exchange=${sqlEsc(exchange)} LIMIT 1`;
      conn.query(sql, (err, result) => {
        if (!err && result.length == 1) {
          resolve(result[0]["transaction_charges"]);
        } else {
          resolve(0);
        }
      });
    });
  } else {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM turnover_tax_rates WHERE exchange=${sqlEsc(exchange)} AND series=${sqlEsc(series)}`;
      conn.query(sql, (err, result) => {
        if (!err && result.length == 1) {
          resolve(result[0]["transaction_charges"]);
        } else {
          resolve(0);
        }
      });
    });
  }
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetBrokingCharges;
module.exports.GetBrokingCharges = GetBrokingCharges;
