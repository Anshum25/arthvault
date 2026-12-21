const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetClientDetails(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM swiftfolios_accounts WHERE account_code = ${sqlEsc(account_code)}`;
        conn.query(sql, (err, result) => {
            if (!err) {
                if (result.length > 0) {
                    resolve(result[0]);
                }
                else {
                    resolve(false);
                }
            }
            else {
                console.log(err)
                resolve(false);
            }
        })
    });
}

module.exports = GetClientDetails;
