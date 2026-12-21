const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const findLatestClose = require('../../Common/findLatestClose');

// findSum / findMaxIndex are used below but their definitions were lost (not defined anywhere in the codebase).
function findSum(array) { notRecovered("findSum"); }
function findMaxIndex(array) { notRecovered("findMaxIndex"); }

async function FindMinCash(req, res, next) {
    const {smallcase_id} = req.query;
    const smallcase = await FetchSmallCasePortfolios(smallcase_id);
    
    let min = 0, max = 10000000

    while(min < max) {
        const mid = parseInt((min+max)/2);
        const dev = findSum(calculateActiveWeight(smallcase, mid).map(el=>el.activeWeight));

        if(mid == min)    break;

        if(dev >= 10){
            min = mid;
        }
        else{
            max = mid;
        }
    }

    res.send({ min_cash: min, success: true });
}

// [lines missing] 4 lines lost here.

function calculateActiveWeight(data, cash) {

    data.forEach(el => el.totalQuantity = 0);
    data[0].totalQuantity = cash;
    
    const sum = findSum(data.map(el => el.totalQuantity*el.currentPrice));
    
    data.forEach(el => {
        el.targetStock = Math.round(parseFloat(el.targetWeight) * sum / el.currentPrice / 100);
        el.proposedWeight = parseFloat(el.targetStock * el.currentPrice / sum).toFixed(2) * 100;
    })


    var weightSum = findSum(data.map(el => el.proposedWeight));
    while (weightSum > 100) {
        var maxIndex = findMaxIndex(data.map(el => el.proposedWeight));
        data[maxIndex].targetStock -= 1;
        data[maxIndex].proposedWeight = parseFloat(data[maxIndex].targetStock * data[maxIndex].currentPrice / sum).toFixed(2) * 100;
        weightSum = findSum(data.map(el => el.proposedWeight));
    }


    data[0].proposedWeight += 100 - weightSum;

    data.forEach(el => {
        el.activeWeight = Math.abs(parseFloat(el.targetWeight)-parseFloat(el.proposedWeight));
    })

    return data;
}

async function FetchSmallCasePortfolios(smallcase_id) {
    let sql = `SELECT isin, stockCode, stockWeight AS targetWeight FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
    let smallcase = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })

    let {close} = await findLatestClose(smallcase.map(el=>el.isin), conn);
    
    smallcase.forEach((el,i) => {
        el.currentPrice = parseFloat(close[i])
    });

    return smallcase;
}

module.exports = { FindMinCash };
