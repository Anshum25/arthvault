const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const { FindStockName } = require("../../Common/FindStockName");
const { convertDate } = require("../../Common/conversionOfDate");
const findLatestClose = require("../../Common/findLatestClose");
/* [missing line] */
/* [missing line] */
async function FetchPortfolio(req, res, next){

    let { smallcase_id } = req.body;

    // console.log(smallcase_id);

    let sql = `SELECT stockCode AS StockCode, isin, stockWeight AS PortfolioWeight, stockWeight AS OldWeight FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
    let portfolio = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
    portfolio = (portfolio.length>0)? await FindStockName(conn, portfolio): [];


    let weightSum = 0;
    portfolio.forEach((elem, i) => {
        elem.PortfolioWeight = parseFloat(elem.PortfolioWeight).toFixed(1);
        weightSum += parseFloat(elem.PortfolioWeight);
    })

    portfolio[0].PortfolioWeight = parseFloat(portfolio[0].PortfolioWeight)+(100-weightSum);

    res.send({portfolio});
}
/* [missing line] */
async function updateValue(req, res, next){
    let { smallcase_id, portfolio, strategy, methodology, objective, frequency, benchmark } = req.body;

    benchmark = benchmark.toUpperCase();
    benchmark = benchmark.split(' ').join('_');
    frequency = frequency.split(' ').join('_');

    let updatedDate = convertDate(new Date());

    updateStrategy(smallcase_id, updatedDate, strategy, methodology, objective, frequency, benchmark, conn);
    pushPortfolio(conn, smallcase_id, portfolio);
    updateInitialPortfolio(smallcase_id, portfolio, updatedDate, conn);
    res.send({success: true});
}
/* [missing line] */
/* [missing line] */
async function pushPortfolio(conn, smallcase_id, portfolio) { notRecovered("pushPortfolio"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function updateInitialPortfolio(smallcase_id, portfolio, updatedDate, conn) {

    let sql = `DELETE FROM smallCase_initial_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if (err) return reject(err);
            resolve(result)
        })
    })

    let values = [];
    for (let i = 0; i < portfolio.length; i++) {
        let row = [];
        row.push(smallcase_id);
        // row.push(user);
        // row.push(strategy);
        row.push(portfolio[i].isin);
        row.push(portfolio[i].StockCode);
        row.push(portfolio[i].PortfolioWeight);
        row.push(updatedDate);
        row.push(convertDate(new Date(portfolio[i].dateCreated)));

        values.push(row)
    }

    sql = 'INSERT INTO smallCase_initial_portfolios (smallcase_id, isin, stockCode, stockWeight, lastUpdateDt, dateCreated) VALUES ?';
    let inserts = await new Promise((resolve, reject) => {
        conn.query(sql, [values], (err, result) => {
            if (err) return reject(err);
            resolve(result);
        })
    })

}
/* [missing line] */
async function updateStrategy(smallcase_id, updatedDate, strategy, methodology, objective, frequency, benchmark, conn) {

    return new Promise((resolve, reject) => {
        const sql = `UPDATE smallCase_portfolios_details SET updatedDate=${sqlEsc(updatedDate)},pName=${sqlEsc(strategy)},objective=${sqlEsc(objective)},methodology=${sqlEsc(methodology)},benchmark=${sqlEsc(benchmark)},rebalancing_frequency=${sqlEsc(frequency)} WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
        conn.query(sql, (err, result) => {
            if (err) resolve(false)
            resolve(true);
        });
    })

}
/* [missing line] */
function findISIN(portfolio){
    let isin = [];
    portfolio.forEach(element => {
        isin.push((element.isin).replace(/(\r\n|\n|\r)/gm, ""))
    });

    return isin;
}
/* [missing line] */
async function calculateStockQuantity(portfolio, TotalValue, conn){

    let isin = findISIN(portfolio);
    let { close } = await findLatestClose(isin, conn);

    let stockPriceSum = 0;

    for(let i=1; i<portfolio.length; i++){
        portfolio[i].stocks = Math.round(TotalValue*parseFloat(portfolio[i].PortfolioWeight)/100/close[i]);
        portfolio[i].PortfolioWeight = parseFloat(portfolio[i].stocks*close[i]/TotalValue*100).toFixed(2);
        stockPriceSum += portfolio[i].stocks*close[i];
    }

    portfolio[0].stocks = parseFloat(TotalValue-stockPriceSum).toFixed(2);
    portfolio[0].PortfolioWeight = parseFloat(portfolio[0].stocks*1/TotalValue*100).toFixed(2);

    return portfolio;
}
/* [missing line] */
async function findLatestTotal(conn, smallcase_id){
    let sql = `SELECT cashValue+stockValue AS TotalValue FROM smallCase_daily_valuation WHERE smallcase_id=${sqlEsc(smallcase_id)} ORDER BY Date DESC LIMIT 1`;
    let TotalValue = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            else resolve(result)
        })
    })

    return parseFloat(TotalValue[0].TotalValue);
}
