const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const { convertDate } = require("../../Common/conversionOfDate");
/* [missing line] */
/* [missing line] */
async function sendValue(req, res, next){

    let strategy = req.body.strategy.trim();
    let smallcase_id = req.body.smallcase_id;

    if(strategy=='New Strategy' || strategy==''){
        res.send({details: false, portfolios: [], backTestResult: []});
        return;
    }

    const details = await fetchDetails(conn, smallcase_id);

    let portfolios = details? await fetchPortfolios(conn, smallcase_id): [];
    // portfolios = details? await FindStockName(conn, portfolios): [];

    let backTestResult = [];

    // let backTestResult = details? await fetchBackTestResult(conn, smallcase_id, details.benchmark.split(' ').join('_')): [];

    res.send({details, portfolios, backTestResult});
}
/* [missing line] */
async function fetchDetails(conn, smallcase_id) {

    let sql = `SELECT * FROM smallCase_portfolios_details WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
    const data = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    if(data.length!=0){

        const details = new Object();
        
        details.smallcase_id = data[0].smallcase_id;
        details.createdDate = convertDate(data[0].createdDate);
        details.strategy = data[0].pName;
        details.objective = data[0].objective;
        details.methodology = data[0].methodology;
        details.benchmark = data[0].benchmark[0] + data[0].benchmark.toLowerCase().split('_').join(' ').slice(1);
        details.frequency = data[0].rebalancing_frequency.split('_').join(' ');
        details.price = data[0].price;

        return details;

    }   else   return false;
}
/* [missing line] */
async function fetchPortfolios(conn, smallcase_id){

    let sql = `SELECT stockCode AS StockCode,stockWeight AS PortfolioWeight, isin FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`

    let data = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    return data;
}
/* [missing line] */
async function fetchBackTestResult(conn, smallcase_id, benchmark){
    
    let sql = `SELECT indexValue AS ${benchmark}, Date FROM smallCase_backtest_results WHERE smallcase_id=${sqlEsc(smallcase_id)}`

    let backTestResult = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    return backTestResult;
}
