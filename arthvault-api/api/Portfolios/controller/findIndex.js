const { notRecovered } = require("../../../exports/NotRecovered");
const {convertDate, increaseDate} = require('../../Common/conversionOfDate');

// deepCopy was used here but its definition was lost (not defined anywhere in the codebase).
function deepCopy(obj) { notRecovered("deepCopy"); }

// [lines missing] 31 lines lost here, including the exported entry point. Compare.js imports this file
// as a default export (`const findIndex = require("./findIndex")`) and calls
// findIndex(conn, portfolioName, account_code), expecting { allDates, index, diffDays }. Its body was lost,
// and its original name clashes with the local helper findIndex(cashFlow, portfolioValue, diffDays) below,
// so the entry point is exported as a gap-mode stub under a separate local name.
async function findIndexEntry(conn, portfolioName, account_code) { notRecovered("findIndex"); }

function findQuantity(originalData, date, element){
    //first duplicate the original data
    var data = deepCopy(originalData);
    var k=0;
    var totalQuantity = 0;
    while(convertDate(data[k].Date) <= date){
        //if side is buy then add to totalquantity
        if(data[k].isin == element && data[k].Side == 'Buy'){
            totalQuantity += parseInt(data[k].Quantity.toString().split(",").join(""));
        }
        //if side is sell then subtract from totalquantity
        if(data[k].isin == element && data[k].Side == 'Sell'){
            totalQuantity -= parseInt(data[k].Quantity.toString().split(",").join(""));
        }
        k++;
        if(k == data.length)  break;    //if we found the last data then break
    }
    return totalQuantity;
}

function findTotalQuantity(isin, date, data, diffDays){

    //find total quantity of unique date and stockCode
    var totalQuantity = [];

    for(var i=0; i<date.length; i++) {
        totalQuantity[i] = [];
        for(var j=0; j<isin.length; j++) {
            totalQuantity[i][j] = findQuantity(data, date[i], isin[j]);
        }

    }

    //use totalQuantity and create whole matrix of entire date(every day)
    //first create a current date starting from the first day
    var temp = new Date(date[0]);
    var totalQuantityMatrix = [];
    var k =0;   //point it to unique date data
    temp = convertDate(temp);
    //we have to copy the data in unique date to other days where buys and sells don't occurs
    for(var i=0; i<diffDays; i++){
        totalQuantityMatrix[i] = [];

        //if current date is less than the uniquedate where buy and sells occur then copy the data in uniquedate to totalQuantityMatrix[i] 
        if(temp < date[k]){
            for(var j=0; j<isin.length; j++){
                totalQuantityMatrix[i][j] = totalQuantity[k-1][j];
            }
        }
        //if current data has buy and sell(i.e. present in uniquedate) then copy that data in totalQuantityMatrix[i] and increse the pointer of uniquedate
        else if(temp == date[k]){
            for(var j=0; j<isin.length; j++){
                totalQuantityMatrix[i][j] = totalQuantity[k][j];
            }
            k++;
        }
        //increase current date


        temp = increaseDate(temp);

    }
    return totalQuantityMatrix;
}

function calculateCashFlow(data, date){
    var cashFlow = 0;
    for(var i=0; i<data.length; i++){
        if(convertDate(data[i].Date) == date){
            //if buy then add to total
            if(data[i].Side == 'Buy'){
                cashFlow += parseFloat(data[i].Net);
            }//if sell then subtract from total
            else{
                cashFlow -= parseFloat(data[i].Net);
            }
        }

    }
    return parseFloat(cashFlow.toFixed(2));
}

function findCashFlow(data, stockCode, date, diffDays){
    var cashFlow = [];
    //create a current date starting from first buy
    var temp = new Date(date[0]);
    var k =0;   //index k is to point to the close data
    temp = convertDate(temp);
    for(var i=0; i<diffDays; i++){
        //if current date is unique (i.e. buy or sells occurs), then calculate cash flow
        if(temp == date[k]){
            cashFlow[i] = calculateCashFlow(data, date[k]);
            k++;
        }//else make it zero
        else{
            cashFlow[i] = 0;
        }
        //increase current date by 1
        temp = increaseDate(temp);

    }
    return cashFlow;
}

function findPortfolioValue(totalQuantity, closingPrice, stockCode, diffDays){

    // console.log(closingPrice)

    let currdate = new Date('2021-09-30');
    var portfolioValue = [];
    //this is basically sum product of totalQuantity and closingPrice matrices
    for(var i=0; i<diffDays; i++){
        portfolioValue[i] = 0;
        for(var j=0; j<stockCode.length; j++){
            // console.log(stockCode[j], totalQuantity[i][j], closingPrice[i][j])
            portfolioValue[i] += totalQuantity[i][j] * parseFloat(CheckAndReturn(closingPrice, i, j));
            // console.log(stockCode[j], " ===> ", totalQuantity[i][j], " ===> ", closingPrice[i][j], " ===> ", portfolioValue[i])
        }  
        // console.log()
        // console.log(currdate, portfolioValue[i])
        // console.log()
        currdate = increaseDate(currdate)
    }
    return portfolioValue;
}

function CheckAndReturn(array, i, j) {
    if (i < array.length) {
        if (j < array[i].length) {
            return array[i][j];
        }
    }
    else {
        return 0;
    }
}

function findIndex(cashFlow, portfolioValue, diffDays){
    var unit = [];
    var index = [];
    //calculate for first array
    unit[0] = 0;
    index[0] = 1;
    //loop from 1 <-- end for unit and index
    for(var i=1; i<diffDays; i++){
        unit[i] = unit[i-1] + cashFlow[i]/index[i-1];

        // console.log(portfolioValue[i], unit[i])
        index[i] = (portfolioValue[i] == 0)? index[i-1] : portfolioValue[i]/unit[i];
    }
    return index;
}

function findAllDates(startDate, diffDays){
    var allDates = [];
    var temp = startDate;
    //add another date at the top since two same dates are gonig to display first
    allDates[0] = temp;
    for(var i=1; i < diffDays; i++){

        allDates[i] = temp;
        temp = increaseDate(temp);
    }
    return allDates;
}

module.exports = findIndexEntry;
