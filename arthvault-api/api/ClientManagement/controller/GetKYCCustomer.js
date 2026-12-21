const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetKYCCustomer(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM customer_kyc WHERE super_user_code=${sqlEsc(account_code)} AND status='Pending'`;
        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true
                });
            }
            else {
                resolve({
                    error: false,
                    data: JSON.parse(JSON.stringify(result))
                })
            }
        })
    });
}

module.exports = GetKYCCustomer;
