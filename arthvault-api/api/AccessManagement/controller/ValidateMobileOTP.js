const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const { GetRoleInfoFromCode } = require("../../Common/UserRoles");
const { GetBrokerDetails } = require("../../Common/GetBrokerDetails");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const GenerateJWTToken = require("./GenerateJWTToken");
const { GetAccount } = require("./UserInfo");
const { ValidateLocalOTP, ValidateChoiceOTP } = require("./MobileOTP");

async function ValidateMobileOTP(mobile, otp, type) {
  return new Promise(async (resolve, reject) => {
    const data = await CheckOTP(mobile, otp);
    if (data.error) {
      resolve({
        error: true,
      });
    } else {
      const user_data = await GetUserData(mobile);

      if (user_data.error) {
        resolve({
          error: true,
        });
      } else {
        if (type === "USER") {
          const token_data = await GenerateJWTToken(user_data.email);
          resolve({ error: false, ...token_data });
        } else if (type === "ADMIN") {
          const token_data = await GenerateJWTToken(user_data.account_code);
          resolve({ ...user_data, ...token_data });
        } else {
          resolve({ ...data });
        }
      }
    }
  });
}

async function CheckOTP(mobile, otp) {
  return new Promise(async (resolve, reject) => {
    const account = await GetAccount(mobile, "USER");

    const role_info = await GetRoleInfoFromCode(account.user_role);

    if (!role_info) {
      resolve({
        error: true,
      });
      return;
    }

    const user_role = role_info["role_type"];
    const account_code = account.account_code;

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

      if (!broker_details) {
        resolve({
          error: true,
        });
        return;
      }

      if (broker === "TIPSONS") {
        const data = await ValidateLocalOTP(mobile,otp);
        resolve(data);
      } else if (broker === "CHOICE") {
        const data = await ValidateChoiceOTP(account_code,otp);
        resolve(data);
      }
    } else {
      const data = await ValidateLocalOTP(mobile,otp);
      resolve(data);
    }

    
  });
}

async function GetUserData(mobile) {
  return new Promise((resolve, reject) => {
    conn.query(
      `SELECT * FROM swiftfolios_accounts WHERE mobile=${sqlEsc(mobile)}`,
      (err, result) => {
        if (!err && result.length > 0) {
          const row = result[0];
          resolve({
            error: false,
            pan: row.pan,
            email: row.email,
            account_code: row.account_code,
          });
        } else {
          resolve({
            error: true,
          });
        }
      }
    );
  });
}

module.exports = ValidateMobileOTP;
