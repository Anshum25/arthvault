const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");

async function GetUserBrokers(account_code) {

    return new Promise((resolve, reject) => {
        const sql = `SELECT T1.custody_user_code,T1.cpcode,T1.broker,T1.trading_code,T1.dp_id,T1.client_id,T1.brokerage,T2.* FROM broker_config AS T1 INNER JOIN broker_contact AS T2 ON T1.broker = T2.broker WHERE T1.account_code=${sqlEsc(account_code)} AND T2.type='BROKER'`;
        conn.query(sql, (err, result) => {
            if (!err) {
                resolve(JSON.parse(JSON.stringify(result)));
            }
            else {
                resolve(false);
            }
        });
    });
}

module.exports = GetUserBrokers;
