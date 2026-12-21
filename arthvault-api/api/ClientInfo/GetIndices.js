const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const { DEFAULT_INDEX_STOCKS } = require("../../exports/IndexStocks");

async function GetIndices(account_code) {
  return new Promise((resolve, reject) => {
    conn.query(
      `SELECT T1.index,T1.orderno FROM frontend_user_indices AS T1 WHERE account_code=${sqlEsc(account_code)}`,
      (err, result) => {
        if (!err) {
          if (result.length === 0) {
            result = DEFAULT_INDEX_STOCKS;
          }
          resolve({
            error: false,
            status: "success",
            data: result,
          });
        } else {
          resolve({
            error: true,
            status: "failure",
          });
        }
      }
    );
  });
}

module.exports = { GetIndices };

