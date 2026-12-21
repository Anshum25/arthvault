const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require('../../../connection/index');


async function SmallCaseSIP(req, res) {
    return new Promise((resolve, reject) => {
        const { pan } = req.query;
        const sql = `SELECT T1.*,T2.pName AS smallcase_name,T2.benchmark FROM smallCase_orders AS T1 INNER JOIN smallCase_portfolios_details AS T2 ON T1.smallcase_id = T2.smallcase_id WHERE T1.pan=${sqlEsc(pan)}`;
        conn.query(sql, (err, result) => {
            if (!err) {
                resolve({
                    error: false,
                    data: result
                })
            }
            else {
                resolve({
                    error: true
                })
            }
        })
    })
}

module.exports = { SmallCaseSIP };
