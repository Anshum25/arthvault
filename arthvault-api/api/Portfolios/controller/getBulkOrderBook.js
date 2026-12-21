// Escaped IN (...) list; an empty list becomes NULL, which matches nothing (IN () is a syntax error).
const SqlInList = (v) => { const a = Array.isArray(v) ? v : [v]; return a.length ? a.map(sqlEsc).join(",") : "NULL"; };
const sqlEsc = require("../../../exports/SqlEscape");
const { convertDate } = require('../../Common/conversionOfDate');

async function getBulkOrderBook(conn, account_codes) {

    const account_code_string = SqlInList(account_codes);
    const sql = `SELECT * FROM order_book WHERE status='Complete' AND accountCode IN (${account_code_string})`;

    const data = await new Promise(async (resolve, reject) => {
        conn.query(sql, async (err, result) => {
            if (err) return reject(err);
            resolve(result);
        })
    });
    const { isin, date, stockNameMap } = await findUnique(data);
    return { data, isin, date, stockNameMap };
}

async function findUnique(data) {
    var isin = new Set();
    var stockNameMap = new Map();
    var date = new Set();

    data.forEach(element => {
        isin.add(element.isin)
        stockNameMap.set(element.isin, element.stockName);
        date.add(convertDate(element.Date));
    });

    //convert set to array
    isin = Array.from(isin);
    date = Array.from(date);

    return { isin, date, stockNameMap };
}

module.exports = getBulkOrderBook;
