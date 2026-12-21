const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const FactSheetReport = require("../../ReportsManagement/controller/FactSheetReport");
const GainLossReport = require("../../ReportsManagement/controller/GainLossReport");
const { ReportEmail } = require("../../Templates/EmailTemplates/ReportEmail");
const SendEmail = require("../../Common/SendEmail");

async function ReportsCron() {

    console.log('--- REPORTS CRON ---');

    const schedule = await GetScheduledReports();
    if (schedule.length === 0) return { error: false }

    const reports_config = await GenerateRequiredReports(schedule);
    if (reports_config.length === 0) return { error: false }

    const report_emails = await EmailReports(reports_config);

    await ModifyReportData(report_emails);

    return {
        error: false
    }

}

async function GetScheduledReports() {

    return new Promise((resolve, reject) => {

        const date = moment().format('YYYY-MM-DD');

        const sql = `SELECT T1.* FROM report_schedule AS T1 WHERE Date(report_date) = ${sqlEsc(date)} AND report_status='active' AND 
        Date(report_date) NOT IN (SELECT report_date FROM report_history WHERE report_id = T1.report_id AND T1.account_code = T1.account_code) `;
        conn.query(sql, (err, result) => {
            if (err) { resolve([]) }
            else {
                resolve(JSON.parse(JSON.stringify(result)));
            }
        });
    });
}

async function GenerateRequiredReports(schedule) {

    let report_config = [];

    const promises = schedule.map(async (s) => {

        const { report_id, report_owner, report_target, portfolio_id, account_code, report_type, report_frequency, report_date } = s;
        let report_data = {};

        let user_code = report_target === 'family' ? report_owner : account_code;

        if (report_type === 'factsheet') {
            report_data = await FactSheetReport(report_target, portfolio_id, user_code);
        }
        else if (report_type === 'gainloss') {
            report_data = await GainLossReport(report_target, portfolio_id, account_code, false);
        }

        if (report_data.error) {
            report_config.push({
                error: true
            })
        } else {

            const { error, ...rest } = report_data;

            report_config.push({
                report_id,
                account_code,
                report_type,
                report_frequency,
                report_date,
                ...rest
            })
        }

    });

    await Promise.all(promises);

    return report_config;

}

async function EmailReports(reports_config) {

    let report_emails = [];

    const promises = reports_config.map(async (r) => {
        const { report_type, report_url, name, email } = r;

        const date = moment().format('DD-MM-YYYY');

        let report_label = report_type === 'factsheet' ? "Factsheet Report" : "Gain & Loss Report";
        const subject = `${brand.BRAND_NAME}: ${report_label}: ${date} - ${TitleCase(name)}`;
        const html = ReportEmail(report_type, report_url);

        const email_sent = await SendEmail([email], subject, '', html, [], brand.INTERNAL_BCC);

        if (email_sent) {
            report_emails.push(r);
        }

    });

    await Promise.all(promises);

    return report_emails;
}

async function ModifyReportData(reports_config) {
    const promises = reports_config.map(async (r) => {
        const insert_result = await InsertReportHistory(r);
        if (insert_result) {
            await UpdateReportSchedule(r);
        }
    });

    await Promise.all(reports_config);
}

async function InsertReportHistory(report) {
    return new Promise((resolve, reject) => {

        const { report_id, account_code, report_type, report_url } = report;
        const report_date = moment().format('YYYY-MM-DD');

        const sql = `INSERT INTO report_history (report_id,report_date,report_url) VALUES (${sqlEsc(report_id)},${sqlEsc(report_date)},${sqlEsc(report_url)})`;

        conn.query(sql, (err, result) => {
            if (!err) { resolve(true) }
            else {
                resolve(false);
            }
        });

    });
}

async function UpdateReportSchedule(report) {
    return new Promise((resolve, reject) => {

        const { report_id, report_type, report_frequency } = report;


        let next_report_date = '';

        if (report_frequency === 'daily'){
            next_report_date = moment().add(1, 'day').format('YYYY-MM-DD');
        }
        else if (report_frequency === 'weekly') {
            next_report_date = moment().startOf('isoWeek').add(moment().isoWeekday() >= 5 ? 1 : 0, 'week').day("friday").format('YYYY-MM-DD');
        }
        else {
            next_report_date = moment().add(1, 'month').startOf('month').format('YYYY-MM-DD');
        }

        const sql = `UPDATE report_schedule SET report_date=${sqlEsc(next_report_date)} WHERE report_id=${sqlEsc(report_id)} AND report_type=${sqlEsc(report_type)}`;


        conn.query(sql, (err, result) => {
            if (!err) { resolve(true) }
            else {
                resolve(false);
            }
        });

    });
}

function TitleCase(string) {
    return string.toLowerCase().replace(/\b\w/g, s => s.toUpperCase());
}

module.exports = ReportsCron;
