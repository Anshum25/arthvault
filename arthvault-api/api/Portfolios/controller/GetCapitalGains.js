// Escaped IN (...) list; an empty list becomes NULL, which matches nothing (IN () is a syntax error).
const SqlInList = (v) => { const a = Array.isArray(v) ? v : [v]; return a.length ? a.map(sqlEsc).join(",") : "NULL"; };
const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const GetStockClose = require("../../Common/GetStockClose");

/* [missing line] */
async function GetCapitalGains(account_code, fy = false) { notRecovered("GetCapitalGains"); }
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
async function GetCapitalGainsBulk(account_codes, fy = false) { notRecovered("GetCapitalGainsBulk"); }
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
async function GetCapitalGainsPortfolio(account_code, portfolio, fy) { notRecovered("GetCapitalGainsPortfolio"); }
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
function DateDiff(firstDate, secondDate) {
    const date1 = new Date(firstDate);
    const date2 = new Date(secondDate);
    const timeDiff = Math.abs(date2.getTime() - date1.getTime());
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return dayDiff;
}

function GenerateBoundDates(fy) {
    if (fy) {
        return {
            'before': ['1970-01-01', `${fy - 1}-03-31`],
            'current': [`${fy - 1}-04-01`, `${fy}-03-31`]
        }
    }
    else {
        return {
            'before': false,
            'current': ['1970-01-01', moment().format('YYYY-MM-DD')]
        }
    }
}

async function GetStockPrice(exchange,token) {
    // return new Promise((resolve, reject) => {
    //     const sql = `SELECT ISIN AS ISIN,SYMBOL AS SYMBOL,CLOSE AS CLOSE FROM nse_bhav_latest WHERE ISIN="${isin}" AND (SERIES = "EQ" OR SERIES = "BE")
    //     UNION
    //     SELECT ISIN_CODE AS ISIN,SC_CODE AS SYMBOL,CLOSE AS CLOSE FROM bse_bhav_latest WHERE ISIN_CODE="${isin}"`;

    //     conn.query(sql, (err, result) => {
    //         if (err) { resolve(false) }
    //         else {
    //             resolve(result);
    //         }
    //     });

    // });

    return new Promise(async(resolve, reject) => {
        const data = await GetStockClose(false,exchange,token);
        if(data.error){
            resolve(false)
        }
        else{
            resolve(data.closevalue)
        }

    });

}

function GroupByISIN(orders_array) {

    let orders_group = {};

    if (!orders_array || orders_array.length == 0) {
        return orders_group;
    }

    orders_array.forEach((order) => {

        const isin = order.isin;

        if (!orders_group[isin]) {
            orders_group[isin] = {
                orders: []
            };
        }

        orders_group[isin]['code'] = order.stockCode;
        orders_group[isin]['orders'].push(order);

    });

    return orders_group;
}

async function GetOrdersArray(account_code, bound_date) {

    return new Promise((resolve, reject) => {
        const sql = `SELECT isin, Date AS date, stockCode, Quantity AS quantity,Side AS type,Net/Quantity as price FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Status="Complete" AND (DATE(Date) BETWEEN ${sqlEsc(bound_date[0])} AND ${sqlEsc(bound_date[1])})`;


        conn.query(sql, function (error, result) {
            if (error) resolve(false);
            else resolve(JSON.parse(JSON.stringify(result)));
        });
    });
}

async function GetBulkOrdersArray(account_codes, bound_date) {

    return new Promise((resolve, reject) => {

        const account_code_string = SqlInList(account_codes);

        const sql = `SELECT isin, Date AS date, stockCode, Quantity AS quantity,Side AS type,Net/Quantity as price FROM order_book WHERE accountCode IN (${account_code_string}) AND Status="Complete" AND (DATE(Date) BETWEEN ${sqlEsc(bound_date[0])} AND ${sqlEsc(bound_date[1])})`;


        conn.query(sql, function (error, result) {
            if (error) resolve(false);
            else resolve(JSON.parse(JSON.stringify(result)));
        });
    });
}

async function GetPortfolioOrdersArray(account_code, portfolio, bound_date) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT isin, Date AS date, stockCode, Quantity AS quantity,Side AS type,Net/Quantity as price FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND portfolioName=${sqlEsc(portfolio)} AND Status="Complete" AND DATE(Date)<=${sqlEsc(bound_date[1])}`;


        conn.query(sql, function (error, result) {
            if (error) resolve(false);
            else resolve(JSON.parse(JSON.stringify(result)));
        });
    });
}

function CalculateCapitalGains(data, currentPrice) { notRecovered("CalculateCapitalGains"); }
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
/* [missing line] */
function FormatNumber(number, precision = 2) {
    if (!number) {
        number = 0;
    }
    return parseFloat(parseFloat(number).toFixed(precision));
}

function ExecuteFIFO(data) {

    data = data.map((d) => {
        return { ...d, quantity: parseInt(d.quantity), price: parseFloat(d.price) }
    });

    let sellData = data.filter((d) => { return d.type === 'Sell' });
    data = data.filter((d) => { return d.type === 'Buy' });

    sellData.forEach((sell, sellIndex) => {
        data.forEach((buy, buyIndex) => {


            if (sell.quantity > 0) {
                if (sell.quantity < buy.quantity) {

                    buy.quantity -= sell.quantity;
                    sell.quantity = 0;
                } else {
                    sell.quantity -= buy.quantity;
                    buy.delete = true;
                }
            } else {
                sell.delete = true;
            }
        });

        data = data.filter(function (obj) {
            if (!obj.delete) {
                return obj;
            }
        });
    });

    sellData = sellData.filter(function (obj) {
        if (!obj.delete) {
            return obj;
        }
    });

    return data;

}

module.exports = { GetCapitalGains, GetCapitalGainsBulk, GetCapitalGainsPortfolio };
