const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection");

async function DeleteReportSchedule(user_code, report_id) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE report_schedule SET report_status='deactive' WHERE report_id=${sqlEsc(report_id)} AND report_owner=${sqlEsc(user_code)}`;
        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true
                });
            }
            else {
                resolve({
                    error: false
                })
            }
        });
    });
}

module.exports = DeleteReportSchedule;
