const sqlEsc = require("../../../exports/SqlEscape");
const {conn} = require('../../../connection/index')

async function SmallCaseExecutionHistory(req, res, next) {
    const {pan} = req.query;
    let sql = `SELECT T1.*, T2.pName AS smallcase_name FROM smallCase_executions AS T1 INNER JOIN smallCase_portfolios_details AS T2 ON T1.smallcase_id=T2.smallcase_id WHERE T1.pan=${sqlEsc(pan)}`
    let records = await new Promise((resolve, reject) => {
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

    res.send(records);
}


module.exports = {SmallCaseExecutionHistory};
