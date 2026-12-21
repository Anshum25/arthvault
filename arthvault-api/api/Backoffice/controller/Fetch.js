const sqlEsc = require("../../../exports/SqlEscape");
const {conn} = require('../../../connection/index');

async function FetchAccountCode(req, res, next){

    let sql = `SELECT ClientID, pan, primaryname FROM user_accounts`
    let ids = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    let accounts = ids.map(el => el.ClientID);
    let pans = ids.map(el=> el.pan);
    let names = ids.map(el=>el.primaryname);
    res.send({ accounts, pans, names });
}

async function FetchPortfolioName(req, res, next){
    const { clientId } = req.body;
    let sql = `SELECT DISTINCT portfolioName FROM order_book WHERE ClientId=${sqlEsc(clientId)}`
    let portfolios = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })

    res.send({ portfolios: portfolios.map(el => el.portfolioName) });
}

async function FetchAuthToken(req, res, next){
    let sql = `SELECT token FROM frontend_token WHERE pan=${sqlEsc(req.params.pan)}`
    let token = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

   if(token.length>0)   res.send({ error: false, token: token[0].token})
   else res.send({ error: true, token: null })
}

module.exports = { FetchAccountCode, FetchAuthToken, FetchPortfolioName }
