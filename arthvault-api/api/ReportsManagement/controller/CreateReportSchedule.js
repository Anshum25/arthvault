const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
/* [missing line] */
/* [missing line] */
async function CreateReportSchedule(owner_code, report_target, portfolio_id, account_code, report_type, report_frequency) { notRecovered("CreateReportSchedule"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function CheckExistingSchedule(owner_code, report_target, portfolio_id, account_code, report_type, report_frequency) {

    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM report_schedule WHERE report_target=${sqlEsc(report_target)} AND report_owner=${sqlEsc(owner_code)} AND (portfolio_id=${sqlEsc(portfolio_id)} OR account_code=${sqlEsc(account_code)}) AND report_type=${sqlEsc(report_type)} AND report_frequency=${sqlEsc(report_frequency)} AND report_status='active'`;

        conn.query(sql, (err, result) => {
            if (err || result.length > 0) {
                resolve(true);
            }
            else {
                resolve(false);
            }
        });

    });
}

module.exports = CreateReportSchedule;
