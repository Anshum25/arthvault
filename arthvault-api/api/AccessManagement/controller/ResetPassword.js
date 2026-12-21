const sqlEsc = require("../../../exports/SqlEscape");
const moment = require("moment");
const { notRecovered } = require("../../../exports/NotRecovered");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetOTP } = require("../../../exports/Utils");
const { SendMobileOTPAPI, ValidateLocalOTP } = require("./MobileOTP");
const { GetCustomerFromCustomerID } = require("./UserInfo");

async function ValidateCustomerDetails(customer_id, pan) {
  return new Promise(async (resolve, reject) => {
    const account_data = await GetCustomerFromCustomerID(customer_id);

    if (!account_data) {
      resolve({
        error: true,
        message: "Please enter valid customer id",
      });
      return;
    }

    const { pan: customer_pan, mobile } = account_data;

    if (customer_pan !== pan) {
      resolve({
        error: true,
        message: "Please enter valid PAN number",
      });
      return;
    }

    const otp = GetOTP();
    const type = "LOCAL";

    const data = await SendMobileOTPAPI(mobile, type, otp);
    resolve({
      error: !data,
      type: type,
    });
  });
}

async function ValidateResetOTP(customer_id, otp) {
  return new Promise(async (resolve, reject) => {
    const account_data = await GetCustomerFromCustomerID(customer_id);
    if (!account_data) {
      resolve({
        error: true,
        message: "Please enter valid customer id",
      });
      return;
    }

    const { mobile } = account_data;
    const data = await ValidateLocalOTP(mobile, otp);
    resolve(data);
  });
}

async function ResetCustomerPassword(customer_id, password) { notRecovered("ResetCustomerPassword"); }
/* [98 lines missing here: rest of ResetCustomerPassword and possibly other lost code] */

async function GetCurrentPassword(account_code, client_id) {
  return new Promise(async (resolve, reject) => {
    const sql = `SELECT * FROM broker_config WHERE account_code=${sqlEsc(account_code)} AND client_id=${sqlEsc(client_id)}`;
    const data = await ExecuteQuery(sql);

    if (!data || !Array.isArray(data) || data.length == 0) {
      resolve(false);
    } else {
      resolve(data[0]["client_password"]);
    }
  });
}

async function UpdateBrokerPassword(account_code,password){
  return new Promise(async (resolve, reject) => {
    const sql = `UPDATE broker_config SET client_password=${sqlEsc(password)} WHERE account_code=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql);
    if (data) {
      resolve(true);
    } else {
      resolve(false);
    }
  });
}

async function UpdatePassword(customer_id, password) {
  return new Promise(async (resolve, reject) => {

    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');

    const sql = `UPDATE swiftfolios_customer_accounts SET customer_password=${sqlEsc(password)}, login_timestamp=${sqlEsc(timestamp)} WHERE customer_id=${sqlEsc(customer_id)}`;
    const data = await ExecuteQuery(sql);
    if (data) {
      resolve(true);
    } else {
      resolve(false);
    }
  });
}

module.exports = {
  ValidateCustomerDetails,
  ValidateResetOTP,
  ResetCustomerPassword,
};
