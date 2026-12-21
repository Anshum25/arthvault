const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');
const moment = require('moment');

async function SaveOrderDetails(order)
{
    const timestamp = moment(Date.now()).add(330,'minutes').format('YYYY-MM-DD HH:mm:ss');

    const limitprice = order['ordertype'] === 'MARKET' ? 0 : order['limitprice'];

    return new Promise((resolve,reject)=>{
        
        const sql = `INSERT INTO order_book (Date,ClientID,portfolioName,isin,stockCode,
        stockName,Quantity,Side,orderMode,orderType,triggerprice,limitPrice,trxnPrice,grossValue,
        Brokerage,exchangeTransactionsCharges,stampDuty,STT,SEBICharges,IGST,Net,
        trxnRefNo,intermediaryCode,omsOrderID,userOrderID,Status) VALUES 
        (${sqlEsc(timestamp)},${sqlEsc(order['clientid'])},${sqlEsc(order['portfolioname'])},
        ${sqlEsc(order['isin'])},${sqlEsc(order['symbol'])},${sqlEsc(order['name'])},${sqlEsc(order['quantity'])},
        ${sqlEsc(order['side'])},${sqlEsc(order['mode'])},${sqlEsc(order['ordertype'])},${sqlEsc(order['triggerprice'])},${sqlEsc(limitprice)},'','','','','','',
        '','','','',${sqlEsc(order['advisorpan'])},${sqlEsc(order['oms_order_id'])},${sqlEsc(order['user_order_id'])},'Pending')`;

        conn.query(sql,(err,result)=>{
            if(!err)
            {
                resolve({
                    error : false
                })
            }
            else
            {
                reject({
                    error : true
                })
            }
        })

    });
}

module.exports = SaveOrderDetails;
