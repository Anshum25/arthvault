const sqlEsc = require("../../../exports/SqlEscape");
const moment = require("moment");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const InsertReportSchedule = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const {  account_code } = data;
      const report_id = moment().valueOf();
      const next_report_date = moment()
        .startOf("isoWeek")
        .add(moment().isoWeekday() >= 5 ? 1 : 0, "week")
        .day("friday")
        .format("YYYY-MM-DD");
      const insertQuery = `INSERT INTO report_schedule (report_id,report_owner,report_target,portfolio_id,account_code,report_type,report_frequency,report_date,report_status) VALUES (${sqlEsc(report_id)},${sqlEsc(account_code)},'customer','',${sqlEsc(account_code)},'factsheet','weekly',${sqlEsc(next_report_date)},'active')`;
      await ExecuteQuery(insertQuery, []);
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { InsertReportSchedule };

