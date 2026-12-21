// Escaped IN (...) list; an empty list becomes NULL, which matches nothing (IN () is a syntax error).
const SqlInList = (v) => { const a = Array.isArray(v) ? v : [v]; return a.length ? a.map(sqlEsc).join(",") : "NULL"; };
const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");
const { GetFamilyPortfolioCustomers } = require("../FamilyPortfolio/controller/GetFamilyPortfolioCustomers");

async function GetFinancialYears(client_type, portfolio_id, account_code) {


    const valid_type = ['customer', 'family'];

    if (!valid_type.includes(client_type)) {
        return {
            error: true
        }
    }

    let start_date = null;

    if (client_type === 'customer') {
        start_date = await GetFirstDate(account_code);
    }
    else {
        const account_codes = await GetFamilyPortfolioCustomers(portfolio_id);
        start_date = await GetFirstDate(account_codes);
    }

    const end_date = moment().format('YYYY-MM-DD');
    const years_array = GetFYArray(start_date, end_date);

    return {
        error: false,
        years: years_array
    }
}

async function GetFirstDate(account_code) {

    return new Promise((resolve, reject) => {

        let sql = '';

        if (Array.isArray(account_code)) {
            const account_code_string = SqlInList(account_code);
            sql = `SELECT Date FROM order_book WHERE accountCode IN (${account_code_string}) AND Status='Complete' ORDER BY DATE(Date) ASC LIMIT 1`;
        }
        else {
            sql = `SELECT Date FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Status='Complete' ORDER BY DATE(Date) ASC LIMIT 1`;
        }


        conn.query(sql, (err, result) => {
            if (err || result.length === 0) {
                resolve(false);
            }
            else {
                resolve(result[0]['Date']);
            }
        });

    });
}
/* [missing line] */
/* [missing line] */
/* [missing line] */
function GetFYArray(start_date, end_date) {
    if (!start_date) return [];

    const start_year = GetFY(start_date);
    const end_year = GetFY(end_date);

    let fy_array = [];

    for (let i = start_year; i <= end_year; i++) {
        fy_array.push(i);
    }

    return fy_array;

}

function GetFY(date) {

    let fy = moment(date).year();
    let month = moment(date).month();
    if (month >= 3) {
        fy = fy + 1;
    }
    return fy;
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetFinancialYears;
module.exports.GetFinancialYears = GetFinancialYears;
