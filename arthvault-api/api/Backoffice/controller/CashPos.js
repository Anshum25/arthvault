const sqlEsc = require("../../../exports/SqlEscape");
const Axios = require("axios");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const GetCashPosition = require("../../ClientInfo/GetCashPosition");
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;
// [lines missing: the rest of this 31-line lost block may have held other code]
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function CashPos(req, res, next){
    let { pan, clientId } = req.params
    const cashpos = await GetCashPosition(clientId);
    if (!cashpos.error) {
        res.json(cashpos.cash ? cashpos.cash : 0);
    }
    else {
        res.json(0);
    }

}
/* [missing line] */
async function convertData(cashPos){
    cashPos = cashPos.data
    let data = new Object()
    cashPos.values.forEach(el => {
        let row = new Object()
        for(let i=1; i<el.length; i++){
            row[cashPos.headers[i]] = el[i]
        }
        data[el[0]] = row
    })

    return data
}
/* [missing line] */
async function fetchCashPos(clientId, token){
    var config = {
        method: 'get',
        url: `${STOCKS_EXECUTION_URL}/funds/view?client_id=${clientId}&type=all`,
        headers: { 
          'Authorization': `Bearer ${token}`
        }
    };
    return new Promise((resolve, reject) => 
        Axios(config)
            .then(response => {
                resolve(response.data)
            })
            .catch(err => {
                resolve(null)
            })
    )
}
/* [missing line] */
async function fetchNetCash(clientId)
{
    return new Promise((resolve,reject)=>{
        const timestamp = moment(Date.now()).add(330,'minutes').format('YYYY-MM-DD');
        const sql = `SELECT SUM(IF(Side='Buy',-1*Net,1*Net)) AS netcash FROM order_book WHERE ClientID=${sqlEsc(clientId)} AND DATE(Date)=${sqlEsc(timestamp)} AND Status='complete'`;
        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0)
            {
                const netcash = result[0]['netcash'];
                resolve(netcash);
            }
            else
            {
                resolve(0);
            }
        });
    })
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

module.exports = CashPos;
