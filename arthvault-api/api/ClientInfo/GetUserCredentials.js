const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");

async function GetUserCredentials(account_code) {
  return new Promise((resolve, reject) => {
    let sql = "";

    if (account_code.includes("MAC") || account_code.includes("BRC")) {
      sql = `SELECT T1.account_code,T1.pan,T2.trading_code,T1.user_role,T1.name FROM swiftfolios_accounts AS T1 LEFT JOIN broker_config AS T2 ON T1.account_code = T2.account_code WHERE T1.account_code=${sqlEsc(account_code)}`;
    } else {
      sql = `SELECT name,user_role FROM swiftfolios_accounts WHERE account_code=${sqlEsc(account_code)}`;
    }

    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        const userecord = result[0];
        resolve({
          error: false,
          userrecord: JSON.parse(JSON.stringify(userecord)),
        });
      } else {
        resolve({
          error: true,
        });
      }
    });
  });
}

module.exports = GetUserCredentials;

