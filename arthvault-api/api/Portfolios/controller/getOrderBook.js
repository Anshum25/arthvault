const sqlEsc = require("../../../exports/SqlEscape");
const {convertDate, increaseDate} = require('../../Common/conversionOfDate');

module.exports = async function getOrderBook(conn, portfolioName, account_code) {

    let sql = '';

    if (!portfolioName || portfolioName.trim() === '') {
        sql = `SELECT * FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Status='Complete' ORDER BY Date ASC`;
    }
    else {
        sql = `SELECT * FROM order_book WHERE portfolioName=${sqlEsc(portfolioName)} AND accountCode=${sqlEsc(account_code)} AND Status='Complete' ORDER BY Date ASC`;
    }

    const data = await new Promise(async (resolve, reject) => {
        conn.query(sql, async(err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    });
    const {isin, date, stockNameMap} = await findUnique(data);
    return{data, isin, date, stockNameMap};
}


async function findUnique(data){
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

    return {isin, date, stockNameMap};
}
