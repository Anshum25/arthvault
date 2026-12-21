const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
async function changePortfolioName(req, res, next) {
    let { oldName, newName } = req.body;
    oldName = oldName.trim().split(' ').join('_');
    newName = newName.trim().split(' ').join('_');

    let sql = `UPDATE order_book SET portfolioName=${sqlEsc(newName)} WHERE portfolioName=${sqlEsc(oldName)}`;
    let updates = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err)  return reject(err);
            resolve(result);
        })
    })

    sendPortfolio(req, res, next);
}
/* [missing line] */
async function sendStrategy(req, res, next){

    const account_code = req.account_code;
    let sql = `SELECT DISTINCT pName, smallcase_id FROM smallCase_portfolios_details WHERE account_code=${sqlEsc(account_code)}`;
    let strategy = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    let Strategy = strategy.map(el => el.pName);
    let SmallcaseId = strategy.map(el => el.smallcase_id);

    res.send({Strategy, SmallcaseId});
}
/* [missing line] */
async function sendPortfolio(req, res, next){
    let sql = 'SELECT DISTINCT portfolioName FROM order_book';
    let portfolio = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    let Portfolio = [];
    portfolio.forEach(element => {
        Portfolio.push(element.portfolioName.split('_').join(' '));
    });
    
    res.send(Portfolio);
}
