const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection");

async function GetRoutedOrders(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND (Status='Approval Pending' OR Status='Pending')`;
        conn.query(sql, (err, result) => {
            if (err || result.length === 0) { resolve([]); }
            else {
                resolve(JSON.parse(JSON.stringify(result)));
            }
        });
    });
}

module.exports = GetRoutedOrders;
