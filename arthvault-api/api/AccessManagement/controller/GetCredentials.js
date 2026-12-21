const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const GenerateJWTToken = require("./GenerateJWTToken");

async function GetCredentials(account_code) {
  return new Promise(async (resolve, reject) => {
    const user_data = await GetUserData(account_code);
    if (user_data.error) {
      resolve({
        error: true,
      });
    } else {
      const token_data = await GenerateJWTToken(account_code);
      resolve({ ...user_data, ...token_data });
    }
  });
}

async function GetUserData(account_code) {
  return new Promise((resolve, reject) => {
    conn.query(
      `SELECT * FROM swiftfolios_accounts WHERE account_code=${sqlEsc(account_code)}`,
      (err, result) => {
        if (!err && result.length > 0 && result.length === 1) {
          resolve({
            error: false,
            pan: result[0].pan,
            name: result[0].name,
            user_role: result[0].user_role,
            account_code: result[0].account_code,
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

module.exports = GetCredentials;

