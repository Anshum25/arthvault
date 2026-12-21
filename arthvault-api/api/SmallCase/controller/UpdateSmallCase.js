const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const moment = require("moment");
const { convertDate } = require("../../Common/conversionOfDate");
const findLatestClose = require("../../Common/findLatestClose");
/* [missing line] */
async function updateSmallCase(account_code, body) {

    // console.log(account_code, body)
    let { smallcase_id, createdDate,strategy, methodology, objective, frequency, benchmark, price, portfolio, annReturns, annRisk, sharpeRatio } = body;


    strategy = strategy;
    benchmark = benchmark.toUpperCase();
    benchmark = benchmark.split(' ').join('_')
    frequency = frequency.split(' ').join('_')

    let updatedDate = convertDate(new Date());

    const exists = await IsExists(account_code,strategy,smallcase_id);

    if(exists){
        return {
            error: true,
            exists: true
        }
    }

    smallcase_id = smallcase_id? smallcase_id : (moment().unix()).toString();
    createdDate = createdDate ? createdDate : moment().format('YYYY-MM-DD');

    

    await updateStrategy(smallcase_id, account_code, createdDate, updatedDate, strategy, methodology, objective, frequency, benchmark, price, annReturns, annRisk, sharpeRatio, conn);
    await updatePortfolio(smallcase_id, portfolio, updatedDate, conn);

    return {
        error: false
    };
    // updateInitialPortfolio(smallcase_id, portfolio, updatedDate, conn);
    // if (!isStrategyExist) updatePortfolio(smallcase_id, portfolio, updatedDate, conn);
    // updatePortfolio(smallcase_id, portfolio, updatedDate, conn)
    // if(withBacktest)    saveBackTest(smallcase_id, pan, strategy, index, benchmark, conn);
}
/* [missing line] */
async function IsExists(account_code,strategy,smallcase_id){
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM smallCase_portfolios_details WHERE pName=${sqlEsc(strategy)} AND account_code=${sqlEsc(account_code)}`;
        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0){

                if(!smallcase_id){
                    resolve(true);
                }
                else{
                    const row = result[0];
                    let sml_id = row['smallcase_id'];
                    if(smallcase_id === sml_id){
                        resolve(false);
                    }
                    else{
                        resolve(true);
                    }
                }
            }
            else{
                resolve(false);
            }
        });
    });
}
/* [missing line] */
/* [missing line] */
async function updateStrategy(smallcase_id, account_code, createdDate, updatedDate, strategy, methodology, objective, frequency, benchmark, price, annReturns, annRisk, sharpeRatio, conn) {

    let sql = `DELETE FROM smallCase_portfolios_details WHERE smallcase_id=${sqlEsc(smallcase_id)}`
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })


    let columnName = `(smallcase_id,account_code, createdDate, updatedDate, pName,
                        objective, methodology, benchmark, rebalancing_frequency, 
                        price, annReturns, annRisk, sharpeRatio)`

    let columnValue = `(${[smallcase_id, account_code, createdDate, updatedDate, strategy, objective, methodology,
                      benchmark, frequency, price, annReturns, annRisk, sharpeRatio].map(sqlEsc).join(",")})`

    sql = `INSERT INTO smallCase_portfolios_details ${columnName} VALUES ${columnValue}`;
    let insert = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

}
/* [missing line] */
/* [missing line] */
async function updateInitialPortfolio(smallcase_id, portfolio, updatedDate, conn) {

    let sql = `DELETE FROM smallCase_initial_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })

    let values = [];
    for(let i=0; i<portfolio.length; i++){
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
            if(err) return reject(err);
            resolve(result);
        })
    })

}
/* [missing line] */
/* [missing line] */
async function updatePortfolio(smallcase_id, portfolio, updatedDate, conn) {

    let sql = `DELETE FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })


    let values = [];
    for(let i=0; i<portfolio.length; i++){
        let row = [];
        row.push(smallcase_id);
        row.push(portfolio[i].isin);
        row.push(portfolio[i].StockCode);
        row.push(portfolio[i].PortfolioWeight);
        row.push(0);
        row.push(updatedDate);

        values.push(row)
    }

    sql = 'INSERT INTO smallCase_portfolios (smallcase_id, isin, stockCode,stockWeight,noofStocks, lastUpdateDt) VALUES ?';
    let inserts = await new Promise((resolve, reject) => {
        conn.query(sql, [values], (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
}
/* [missing line] */
/* [missing line] */
async function saveBackTest(smallcase_id, pan, strategy, index, benchmark, conn){
    let sql = `DELETE FROM smallCase_backtest_results WHERE smallcase_id=${sqlEsc(smallcase_id)}`
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })

    benchmark = benchmark.split('_').join(' ');

    let values = [];
    for(let i=1; i<index.length; i++){
        let row = [];
        row.push(smallcase_id)
        // row.push(pan);
        // row.push(strategy);
        row.push(index[i].date);
        row.push(parseFloat(index[i].Portfolio).toFixed(4));

        values.push(row)
    }

    sql = 'INSERT INTO smallCase_backtest_results (smallcase_id, Date, indexValue) VALUES ?';
    let inserts = await new Promise((resolve, reject) => {

        conn.query(sql, [values], (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

}
/* [missing line] */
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
    portfolio[0].PortfolioWeight = parseFloat(portfolio[0].stocks*close[0]/TotalValue*100).toFixed(2);

    return portfolio;
}
/* [missing line] */
/* [missing line] */
function findISIN(portfolio){
    let isin = [];
    portfolio.forEach(element => {
        isin.push((element.isin).replace(/(\r\n|\n|\r)/gm, ""))
    });

    return isin;
}
