const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetReportHistory(user_code) {

    return new Promise((resolve, reject) => {
        const sql = `SELECT T1.*,T2.* FROM 
        (SELECT super_user_code AS user,name,account_code AS user_code FROM swiftfolios_accounts 
          UNION
         SELECT portfolio_owner AS user,portfolio_name AS name,portfolio_id AS user_code FROM family_portfolios) AS T1
         INNER JOIN 
         (SELECT T3.*,T4.report_date AS report_execution_date,T4.report_url FROM report_schedule AS T3 INNER JOIN report_history AS T4 ON T3.report_id = T4.report_id WHERE T3.report_owner=${sqlEsc(user_code)}) AS T2
         ON ((T1.user = T2.report_owner OR T1.user_code = T2.report_owner) AND (T1.user_code = T2.account_code) OR (T1.user_code = T2.portfolio_id)) WHERE (T1.user=${sqlEsc(user_code)} || T1.user_code = ${sqlEsc(user_code)}) ORDER BY T2.report_execution_date DESC
            `;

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

module.exports = GetReportHistory;
