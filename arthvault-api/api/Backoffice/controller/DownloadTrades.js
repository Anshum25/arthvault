const sqlEsc = require("../../../exports/SqlEscape");
const { sendNotRecovered } = require("../../../exports/NotRecovered");
const XLSX = require("xlsx");
const path = require("path");
const moment = require("moment");
const { conn } = require("../../../connection/index");

function titleCase(str) {
    return str.toLowerCase().replace(/\b\w/g, s => s.toUpperCase());
}
/* [missing line] */
/* [missing line] */
async function DownloadTrades(req, res, next) { return sendNotRecovered(res, "DownloadTrades"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GenerateTradeFile(data, filename) {
    let workBook = XLSX.utils.book_new();
    const workSheet = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(workBook, workSheet, `Sheet1`);
    XLSX.writeFile(workBook, path.join(__dirname + `../../../Uploads/${filename}`));
}
/* [missing line] */
async function saveOrder(order) {
    const timestamp = moment(Date.now()).add(330, 'minutes').format('YYYY-MM-DD HH:mm:ss');
    let tradedate = order['trade_date'] ? order['trade_date'] : moment(Date.now()).add(330, 'minutes').format('YYYY-MM-DD');

    return new Promise((resolve, reject) => {

        const sql = `INSERT INTO order_book (Date,TradeDate,ClientID,portfolioName,isin,stockCode,
        stockName,Quantity,Side,orderMode,orderType,triggerprice,limitPrice,trxnPrice,grossValue,
        Brokerage,exchangeTransactionsCharges,stampDuty,STT,SEBICharges,IGST,Net,
        trxnRefNo,intermediaryCode,omsOrderID,userOrderID,Status) VALUES 
        (${sqlEsc(timestamp)},${sqlEsc(tradedate)},${sqlEsc(order['clientid'])},${sqlEsc(order['portfolioname'])},
        ${sqlEsc(order['isin'])},${sqlEsc(order['symbol'])},${sqlEsc(order['name'])},${sqlEsc(order['quantity'])},
        ${sqlEsc(order['side'])},${sqlEsc(order['mode'])},${sqlEsc(order['ordertype'])},${sqlEsc(order['triggerprice'])},${sqlEsc(order['limitprice'])},'','','','','','',
        '','','',${sqlEsc(order['trxn_id'])},${sqlEsc(order['advisorpan'])},${sqlEsc(order['oms_order_id'])},${sqlEsc(order['user_order_id'])},'Pending')`;

        conn.query(sql, (err, result) => {
            if (!err) {
                resolve({
                    error: false
                })
            }
            else {
                reject({
                    error: true
                })
            }
        })

    });
}

module.exports = DownloadTrades;
