const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetReportSchedule(user_code) {

    return new Promise((resolve, reject) => {
        const sql = `SELECT T1.*,T2.name,T2.email,T2.mobile FROM report_schedule AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.account_code = T2.account_code WHERE T1.report_owner=${sqlEsc(user_code)} AND T1.report_status='active'
        UNION
        SELECT T1.*,T2.portfolio_name AS name,'' AS email,'' AS mobile FROM report_schedule AS T1 INNER JOIN family_portfolios AS T2 ON T1.portfolio_id = T2.portfolio_id WHERE T1.report_owner=${sqlEsc(user_code)} AND T1.report_status='active'`;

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
        });

    });
}

module.exports = GetReportSchedule;
