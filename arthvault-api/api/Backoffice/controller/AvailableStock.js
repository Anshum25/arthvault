const sqlEsc = require("../../../exports/SqlEscape");
const { sendNotRecovered } = require("../../../exports/NotRecovered");
const Axios = require("axios");
const { conn } = require("../../../connection/index");
const { convertDate } = require("../../Common/conversionOfDate");
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function AvailableStock(req, res, next){ return sendNotRecovered(res, "AvailableStock"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function GetChange(stock_details) {
    let oldval = stock_details && stock_details.previous_close;
    let newval = stock_details && stock_details.ltp;
    const diff = newval - oldval;
    return (diff / oldval) * 100;
}
/* [missing line] */
async function fetchHolding(clientId, token){
    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/holdings?client_id=${clientId}`,
        headers: { 
          'Authorization': `Bearer ${token}`
        }
    };
    return new Promise((resolve, reject) => 
        Axios(config)
            .then(response => {
                resolve(response.data.data.holdings)
            })
            .catch(err => {
                resolve(null)
            })
    )
}
/* [missing line] */
async function getAuthToken(clientId){
    let sql = `SELECT Token AS token FROM frontend_user_credentials WHERE UserID=${sqlEsc(clientId)}`
    let token = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

   if(token.length>0)   return token[0].token
   else return null
}
/* [missing line] */
async function getFromDatabase(clientId, portfolioName){
    let sql = `SELECT isin,stockCode, SUM(IF(Side = 'Buy',Quantity,-1 * Quantity)) AS Quantity FROM order_book WHERE ClientID=${sqlEsc(clientId)} AND portfolioName=${sqlEsc(portfolioName)} AND Status='Complete' GROUP BY isin`
    let data = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })
    return data
}
/* [missing line] */
async function getTodaysFromDatabase(clientId, portfolioName){
    let sql = `SELECT isin,stockCode, SUM(IF(Side = 'Buy',Quantity,-1 * Quantity)) AS Quantity FROM order_book WHERE ClientID=${sqlEsc(clientId)} AND portfolioName=${sqlEsc(portfolioName)} AND Date=${sqlEsc(convertDate(new Date()))} AND Status='Complete' GROUP BY isin`
    let todays = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })
    return todays
}

module.exports = AvailableStock;
