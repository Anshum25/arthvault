const sqlEsc = require("../../../exports/SqlEscape");
const { Rebalance } = require('./Rebalance');
const {conn} = require('../../../connection/index');
const findLatestClose = require('../../Common/findLatestClose');

async function FetchStrategyStock(req, res, next){
    const { smallcase_id, account_code } = req.query;
    const { portfolioName, capital } = req.body;

    let sql = `SELECT isin, stockCode, stockWeight AS targetWeight FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
    let smallcase = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
    let { close } = await findLatestClose(smallcase.map(el => el.isin), conn);

    // console.log(close)

    smallcase.forEach((el,i) => {
        el.currentPrice = parseFloat(close[i])
    });

    const data = await Rebalance(account_code, smallcase, portfolioName, capital);

    res.send(data);
}

module.exports = {FetchStrategyStock}
