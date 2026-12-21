const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const axios = require("axios");
const { conn } = require("../../../connection/index");
const { GetOTP } = require("../../../exports/Utils");
const { EncryptText } = require("../../../exports/ChoiceEncrypt");
const { GetRoleInfoFromCode } = require("../../Common/UserRoles");
const { GetBrokerDetails } = require("../../Common/GetBrokerDetails");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const { ExecuteAPIRoute } = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");
const { GetChoiceAccountDetails, UpdateToken } = require("./UserInfo");

// TODO(recovery): value lost (original source unknown). Fixed to PRODUCTION so the OTP is really sent and never
// logged; DEVELOPMENT mode prints OTPs to the console and must not be switchable by an undocumented setting.
// Local development only: with NODE_ENV=development AND DEV_PRINT_OTP=true, OTPs are written
// to the API log instead of being sent by SMS/email. Never set these on a server.
const WORKING_ENVIRONMENT =
  process.env.NODE_ENV === "development" && process.env.DEV_PRINT_OTP === "true" ? "DEVELOPMENT" : "PRODUCTION";

let current_otp;

async function GenerateMobileOTP(account) {
  return new Promise(async (resolve, reject) => {
    const role_info = await GetRoleInfoFromCode(account.user_role);

    if (!role_info) {
      resolve(false);
      return;
    }

    const user_role = role_info["role_type"];
    const account_code = account.account_code;

    if (user_role === "CUSTOMER") {
      const account_details = await GetAccountDetails(account_code);

      if (!account_details || account_details?.error) {
        resolve(false);
        return;
      }

      const broker = account_details["data"]["broker"];
      const broker_details = await GetBrokerDetails(broker);

      // if (!broker_details) {
      //   resolve(false);
      //   return;
      // }

      if (broker === "TIPSONS") {
        const OTP = GetOTP();
        resolve({
          type: "LOCAL",
          otp: OTP,
        });
      } else if (broker === "CHOICE") {
        const OTP = await GetChoiceOTP(account_code);
        resolve({
          type: "API",
          otp: OTP,
        });
      } else {
        const OTP = GetOTP();
        resolve({
          type: "LOCAL",
          otp: OTP,
        });
      }
    } else {
      const OTP = GetOTP();
      resolve({
        type: "LOCAL",
        otp: OTP,
      });
    }
  });
}

async function SendMobileOTPAPI(mobile, type = "LOCAL", otp) {
  return new Promise(async (resolve, reject) => {
    //save otp into db
    await SaveOTPMobile(mobile, otp);

    if (WORKING_ENVIRONMENT === "DEVELOPMENT") {
      console.log("DEVELOPMENT MOBILE OTP:", otp);
      resolve(true);
    } else {
      if (type === "LOCAL") {
        SendMobileOTPToUser(mobile, otp)
          .then(() => {
            resolve(true);
          })
          .catch((err) => {
            console.log(err);
            resolve(false);
          });
      } else {
        resolve(true);
      }
    }
  });
}

async function GetChoiceOTP(account_code) {
  return new Promise(async (resolve, reject) => {
    const account_details = await GetChoiceAccountDetails(account_code);
    if (!account_details) {
      resolve(false);
      return;
    }

    const { client_id, client_password } = account_details;

    let data = {
      UserId: client_id,
      Pwd: EncryptText(client_password),
    };

    console.log("===== GENERATE OTP =====");

    let otp_data = await ExecuteAPIRoute(
      account_code,
      {
        method: "POST",
        route: "LoginTOTP",
        auth: false,
        body: data,
      },
      false
    );

    console.log("broker OTP API status:", otp_data && otp_data.Status);

    if (otp_data.Status != "Success") {
      resolve(false);
      return;
    }

    data = {
      UserId: EncryptText(client_id),
    };

    console.log("===== GET OTP =====");

    otp_data = await ExecuteAPIRoute(
      account_code,
      {
        method: "POST",
        route: "GetClientLoginTOTP",
        auth: false,
        body: data,
      },
      false
    );

    if (otp_data.Status != "Success") {
      resolve(false);
      return;
    }

    current_otp = otp_data.Response || false;

    if (!current_otp) {
      resolve(false);
      return;
    } else {
      resolve(current_otp);
    }
  });
}

async function SendMobileOTPToUser(mobile, otp) {
  const status = await SendMSG91OTP(mobile, otp);
  console.log("OTP SEND STATUS:", status);
  return status === "success";
}

async function SaveOTPMobile(mobile, otp) {
  const sql = `REPLACE INTO frontend_mobileotp (mobile, otp) VALUES(${sqlEsc(mobile)},${sqlEsc(otp)})`;
  return await conn.query(sql, (err, response) => {
    if (!err) {
      return true;
    } else {
      return false;
    }
  });
}

// Checks and consumes the OTP in one statement, so each OTP works only once.
async function ValidateLocalOTP(mobile, otp) {
  return new Promise((resolve, reject) => {
    if (!mobile || !otp) {
      resolve({ error: true });
      return;
    }
    conn.query(
      "DELETE FROM frontend_mobileotp WHERE mobile = ? AND otp = ?",
      [String(mobile), String(otp)],
      (err, result) => {
        if (!err && result && result.affectedRows === 1) {
          resolve({
            error: false,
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

async function ValidateChoiceOTP(account_code, otp) {
  return new Promise(async (resolve, reject) => {
    const account_details = await GetChoiceAccountDetails(account_code);
    if (!account_details) {
      resolve({
        error: true,
      });
      return;
    }

    console.log("===== VALIDATE OTP =====");

    const { client_id } = account_details;

    const data = {
      UserId: client_id,
      otp: otp,
    };

    const otp_data = await ExecuteAPIRoute(
      account_code,
      {
        method: "POST",
        route: "ValidateTOTP",
        auth: false,
        body: data,
      },
      false
    );

    console.log("broker OTP API status:", otp_data && otp_data.Status);

    if (otp_data.Status != "Success") {
      resolve({
        error: true,
      });
      return;
    }

    const token = otp_data.Response?.SessionId || false;

    if (!token) {
      resolve({
        error: true,
      });
      return;
    }

    // save token
    const token_update = await UpdateToken(account_code, client_id, token);

    if (token_update) {
      resolve({
        error: false,
      });
    } else {
      resolve({
        error: true,
      });
    }
  });
}

async function GetGeneratedLocalOTP(account_code){
  return new Promise((resolve, reject) => {
    conn.query(
      `SELECT T1.mobile,T2.otp FROM swiftfolios_accounts AS T1 INNER JOIN frontend_mobileotp AS T2 ON T1.mobile = T2.mobile WHERE T1.account_code = ${sqlEsc(account_code)}`,
      (err, result) => {
        if (!err && result.length > 0 && result.length === 1) {
          resolve(result[0].otp);
        } else {
          resolve(false);
        }
      }
    );
  });
}

async function GetGeneratedChoiceOTP(account_code) {
  return new Promise(async (resolve, reject) => {
    const account_details = await GetChoiceAccountDetails(account_code);
    if (!account_details) {
      resolve(false);
      return;
    }

    const { client_id } = account_details;

    let data = {
      UserId: EncryptText(client_id),
    };

    const otp_data = await ExecuteAPIRoute(
      account_code,
      {
        method: "POST",
        route: "GetClientLoginTOTP",
        auth: false,
        body: data,
      },
      false
    );

    if (otp_data.Status != "Success") {
      resolve(false);
      return;
    }

    current_otp = otp_data.Response || false;

    if (!current_otp) {
      resolve(false);
      return;
    } else {
      resolve(current_otp);
    }
  });
}

async function SendMSG91OTP(mobile, otp) {
  try {
    const auth_key = process.env.MSG91_AUTH_KEY;
    const url = `https://api.msg91.com/api/sendotp.php?authkey=${auth_key}&mobile=91${mobile}&message=${encodeURIComponent(`${otp} is your OTP to log into ${brand.BRAND_NAME}. Please do not share this OTP with anyone.`)}&sender=${process.env.MSG91_SENDER_ID}&otp=${otp}&DLT_TE_ID=${process.env.MSG91_DLT_TEMPLATE_ID}`;
    const response = await axios.get(url);
    const data = response.data;
    const status = data?.type;
    return status;
  } catch (err) {
    console.error("Error sending OTP:", err.message);
    return "error";
  }
}

module.exports = {
  GenerateMobileOTP,
  SendMobileOTPAPI,
  ValidateLocalOTP,
  ValidateChoiceOTP,
  GetGeneratedLocalOTP,
  GetGeneratedChoiceOTP,
};
