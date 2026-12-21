const sqlEsc = require("../../../exports/SqlEscape");
const moment = require("moment");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetRoleInfoFromCode } = require("../../Common/UserRoles");
const { GetBrokerDetails } = require("../../Common/GetBrokerDetails");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const GenerateJWTToken = require("./GenerateJWTToken");
const { GetCustomerFromCustomerID } = require("./UserInfo");
const {
  ValidateLocalOTP,
  ValidateChoiceOTP,
} = require("./MobileOTP");

async function ValidateCustomerOTP(customer_id, otp, app = "true") {
  return new Promise(async (resolve, reject) => {
    const account = await GetCustomerFromCustomerID(customer_id);

    if (!account) {
      resolve({
        error: true,
      });
      return;
    }

    if (!otp) {
      resolve({
        error: true,
      });
      return;
    }

    const data = await CheckOTP(account, otp);

    if (data.error) {
      resolve({
        error: true,
      });
    } else {
      await UpdateLogin(customer_id);
      if (app === "true") {
        await UpdateAppLogin(account.account_code);
      }
      const token_data = await GenerateJWTToken(account.account_code);
      resolve({ error: false, ...token_data });
    }
  });
}

async function UpdateLogin(customer_id) {
  return new Promise(async (resolve, reject) => {
    const timestamp = moment().format("YYYY-MM-DD HH:mm:ss");

    const sql = `UPDATE swiftfolios_customer_accounts SET login_timestamp=${sqlEsc(timestamp)} WHERE customer_id=${sqlEsc(customer_id)}`;
    const data = await ExecuteQuery(sql);

    if (data) {
      resolve(true);
    } else {
      resolve(false);
    }
  });
}

async function UpdateAppLogin(account_code) {
  return new Promise(async (resolve, reject) => {
    const sql = `UPDATE frontend_app_pin SET LOGIN='1' WHERE ACCOUNT_CODE=${sqlEsc(account_code)} AND BLOCKED='0'`;
    const data = await ExecuteQuery(sql);

    if (data) {
      resolve(true);
    } else {
      resolve(false);
    }
  });
}

async function CheckOTP(account, otp) {
  return new Promise(async (resolve, reject) => {
    const { account_code, mobile } = account;

    const role_info = await GetRoleInfoFromCode(account.user_role);

    if (!role_info) {
      resolve({
        error: true,
      });
      return;
    }

    const user_role = role_info["role_type"];

    if (user_role === "CUSTOMER") {
      const account_details = await GetAccountDetails(account_code);

      if (!account_details || account_details?.error) {
        resolve({
          error: true,
        });
        return;
      }

      const broker = account_details["data"]["broker"];
      const broker_details = await GetBrokerDetails(broker);

      // if (!broker_details) {
      //   resolve({
      //     error: true,
      //   });
      //   return;
      // }

      if (broker === "TIPSONS") {
        const data = await ValidateLocalOTP(mobile, otp);
        resolve(data);
      } else if (broker === "CHOICE") {
        const data = await ValidateChoiceOTP(account_code, otp);
        resolve(data);
      } else {
        const data = await ValidateLocalOTP(mobile, otp);
        resolve(data);
      }
    } else {
      const data = await ValidateLocalOTP(mobile, otp);
      resolve(data);
    }
  });
}

module.exports = ValidateCustomerOTP;
