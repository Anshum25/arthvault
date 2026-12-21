const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const GenerateJWTToken = require("./GenerateJWTToken");

async function ValidateOTP(email, otp, type) {
  return new Promise(async (resolve, reject) => {
    const data = await CheckOTP(email, otp);
    if (!data) {
      resolve({
        error: true,
      });
    } else {
      if (type === "USER") {
        const token_data = await GenerateJWTToken(email);
        resolve({ error: false, ...token_data });
      } else if (type === "ADMIN" || type === "DEALER") {
        const user_data = await GetUserData(email, type);
        if (user_data.error) {
          resolve({
            error: true,
          });
        } else {
          const token_data = await GenerateJWTToken(user_data.account_code);
          resolve({ ...user_data, ...token_data });
        }
      } else {
        resolve({ ...data });
      }
    }
  });
}

// Checks and consumes the OTP in one statement, so each OTP works only once.
async function CheckOTP(email, otp) {
  try {
    if (!email || !otp) return false;
    const data = await ExecuteQuery(
      "DELETE FROM frontend_emailotp WHERE email = ? AND otp = ?",
      [String(email), String(otp)]
    );
    if (data && data.affectedRows === 1) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function GetUserData(email, type) {
  let sql_query = "";

  if (type === "ADMIN") {
    sql_query = `SELECT * FROM swiftfolios_admin_accounts WHERE email=${sqlEsc(email)}`;
  } else if (type === "DEALER") {
    sql_query = `SELECT * FROM swiftfolios_dealer_accounts WHERE email=${sqlEsc(email)}`;
  } else {
    sql_query = false;
  }

  if (!sql_query) {
    return {
      error: true,
    };
  }

  try {
    const data = await ExecuteQuery(sql_query);
    if (data && data.length > 0) {
      return {
        error: false,
        account_code: data[0].account_code,
      };
    }

    return {
      error: true,
    };
  } catch (error) {
    return {
      error: true,
    };
  }
}

module.exports = ValidateOTP;
