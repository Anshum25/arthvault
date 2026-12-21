const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");
const { BROKERAGE_PERCENTAGE } = require("../../exports/Constants");
const GetSwiftAccount = require("./GetSwiftAccount");
const GetMACustomers = require("../Portfolios/controller/GetMACustomers");
const GetPortfolio = require("../Portfolios/controller/Portfolio");

async function GetSuperUserData(account_code) {
  let account_data = await GetSwiftAccount(account_code);

  if (account_data.error) return { error: true };
  account_data = account_data.data;

  let customers = await GetMACustomers(account_code);

  if (customers.error) return { error: true };
  customers = customers.customers;

  // customers = customers.filter((c)=>{
  //     return c['user_role'] === 'MAC';
  // });

  customers = await GetCustomerDetails(customers);

  const snapshot = await GerSuperUserSnapShot(account_code, customers);

  return {
    error: false,
    account_data,
    customers,
    snapshot,
  };
}

async function GetCustomerDetails(customers) {
  let customer_details = [];
  const promises = customers.map(async (c) => {
    const data = await GetPortfolio("", c.account_code);

    let portfolio_info = {
      investment_cost: 0,
      current_value: 0,
      profit_loss: 0,
      total_returns: 0,
      cash_position: 0,
    };

    if (!data.error) {
      const { sum } = data;
      const {
        costValueSum,
        currentValueSum,
        profitLoss,
        totalReturnSum,
        cashValueVirtual = 0,
      } = sum;

      portfolio_info = {
        investment_cost: costValueSum,
        current_value: currentValueSum,
        profit_loss: profitLoss,
        total_returns: totalReturnSum,
        cash_position: cashValueVirtual,
      };
    }

    customer_details.push({
      ...c,
      ...portfolio_info,
    });
  });

  await Promise.all(promises);

  // sort customers by current value
  customer_details =
    customer_details.length === 0
      ? []
      : customer_details.sort((c1, c2) => {
          return parseFloat(c2.current_value) - parseFloat(c1.current_value);
        });

  return customer_details;
}

async function GerSuperUserSnapShot(account_code, customers) {
  let snapshot = {};
  let assets = 0,
    netflow = 0;

  snapshot["clients"] = customers.length;

  customers.map((c) => {
    assets += parseFloat(c["current_value"]);
    netflow += parseFloat(c["cash_position"]);
  });

  snapshot["assets"] = parseFloat(assets).toFixed(2);
  snapshot["netflow"] = parseFloat(netflow).toFixed(2);

  const details = await GetSuperUserOrderDetails(account_code);

  snapshot["transactions"] = parseInt(details["transactions"]);
  snapshot["brokerage"] = (
    parseFloat(details["brokerage"]) *
    (BROKERAGE_PERCENTAGE / 100)
  ).toFixed(2);
  snapshot["turnover"] = parseFloat(details["turnover"]).toFixed(2);

  return snapshot;
}

async function GetSuperUserOrderDetails(account_code) {
  return new Promise(async (resolve, reject) => {
    const brokerage = await GetBrokerageMonth(account_code);

    const sql = `SELECT COUNT(*) AS TOTAL, SUM(grossValue) AS TURNOVER FROM order_book WHERE intermediaryCode=${sqlEsc(account_code)} AND Status='Complete'`;
    conn.query(sql, (err, result) => {
      if (err || result.length === 0) {
        resolve({
          transactions: 0,
          brokerage: 0,
          turnover: 0,
        });
      } else {
        resolve({
          transactions: result[0]["TOTAL"],
          brokerage: brokerage,
          turnover: result[0]["TURNOVER"] || 0,
        });
      }
    });
  });
}

async function GetBrokerageMonth(account_code) {
  return new Promise((resolve, reject) => {
    const month_start_date = moment().startOf("M").format("YYYY-MM-DD");

    const sql = `SELECT SUM(BROKERAGE) AS BROKERAGE FROM order_book WHERE intermediaryCode=${sqlEsc(account_code)} AND Status='Complete' AND Date >= 
        ${sqlEsc(month_start_date)}`;
    conn.query(sql, (err, result) => {
      if (err || result.length === 0) {
        resolve(0);
      } else {
        resolve(result[0]["BROKERAGE"] || 0);
      }
    });
  });
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetSuperUserData;
module.exports.GetSuperUserData = GetSuperUserData;
