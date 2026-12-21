// Escaped IN (...) list; an empty list becomes NULL, which matches nothing (IN () is a syntax error).
const SqlInList = (v) => { const a = Array.isArray(v) ? v : [v]; return a.length ? a.map(sqlEsc).join(",") : "NULL"; };
const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");

async function GetBulkAccountDetails(account_codes = []) {
  const account_code_string = SqlInList(account_codes);
  return new Promise((resolve, reject) => {
    const sql = `SELECT T1.pan,T1.name,T1.mobile,T1.email,T1.account_code,T1.user_role,T1.super_user_code,IFNULL(T2.cpcode,'-') AS cpcode ,IFNULL(T2.custody_user_code,'-') AS custody_user_code,IFNULL(T2.trading_code,'-') AS trading_code,IFNULL(T2.dp_id,'-') AS dp_id,IFNULL(T2.client_id,'-') AS client_id,IFNULL(T2.client_id,'-') AS client_id,T2.broker AS broker FROM swiftfolios_accounts AS T1 LEFT JOIN broker_config AS T2 
        ON T1.account_code=T2.account_code WHERE T1.account_code IN (${account_code_string})`;
    conn.query(sql, (err, result) => {
      if (err || result.length === 0) {
        resolve({
          error: true,
        });
      } else {
        resolve({
          error: false,
          data: JSON.parse(JSON.stringify(result)),
        });
      }
    });
  });
}

module.exports = GetBulkAccountDetails;

