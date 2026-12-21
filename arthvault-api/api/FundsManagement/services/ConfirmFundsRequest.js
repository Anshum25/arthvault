const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const moment = require("moment");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function ConfirmFundsRequest(request_id) { notRecovered("ConfirmFundsRequest"); }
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function UpdateCashAmount(account_code, request_id) {
  try {
    const cash_data = await GetLatestCashEntry(account_code);
    const request_data = await GetRequest(request_id);

    if (!cash_data || !request_data) {
      return false;
    }

    const {
      CUSTODY_USER_CODE,
      BEGINNING_INTERNAL_CASH,
      TOTAL_INVESTMENT,
    } = cash_data;
    const { request_type, amount } = request_data;

    const new_cash =
      request_type == "payin"
        ? parseFloat(BEGINNING_INTERNAL_CASH) + parseFloat(amount)
        : parseFloat(BEGINNING_INTERNAL_CASH) - parseFloat(amount);

    const timestamp = moment().format('YYYY-MM-DD')

    const insert_query = `INSERT INTO frontend_cash_managed VALUES(${sqlEsc(account_code)},${sqlEsc(CUSTODY_USER_CODE)},${sqlEsc(new_cash)},${sqlEsc(TOTAL_INVESTMENT)},${sqlEsc(timestamp)})`;

    await ExecuteQuery(insert_query);
    return true;
  } catch (error) {
    return false;
  }
}

async function GetRequest(request_id) {
  const sql_query = `SELECT * FROM frontend_payinout WHERE request_id=${sqlEsc(request_id)} LIMIT 1`;
  const data = await ExecuteQuery(sql_query);
  if (data && data.length > 0) {
    return data[0];
  }
  return false;
}

async function GetLatestCashEntry(account_code) {
  const sql_query = `SELECT * FROM frontend_cash_managed WHERE ACCOUNT_CODE=${sqlEsc(account_code)} ORDER BY TIMESTAMP DESC LIMIT 1`;
  const data = await ExecuteQuery(sql_query);
  if (data && data.length == 1) {
    return data[0];
  }
  return false;
}

module.exports = ConfirmFundsRequest;
