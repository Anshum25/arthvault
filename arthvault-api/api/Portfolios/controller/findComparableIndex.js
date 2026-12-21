const { notRecovered } = require("../../../exports/NotRecovered");
const { convertDate } = require('../../Common/conversionOfDate');

// [lines missing] 21 lines lost here, including the exported entry point. Compare.js imports this file
// as a default export (`const findComparableIndex = require("./findComparableIndex")`) and calls
// findComparableIndex(benchmark, conn, allDates, diffDays); its body was lost, so it is a gap-mode stub.
async function findComparableIndex(benchmark, conn, allDates, diffDays) { notRecovered("findComparableIndex"); }

async function findIndex(comparableValue, diffDays){
    var comparableIndex = [];
    comparableIndex[0] = 1;
    for(var i=1; i<diffDays; i++){
        comparableIndex[i] = comparableIndex[i-1]*(parseFloat(comparableValue[i])/parseFloat(comparableValue[i-1]));
    }
    return comparableIndex;
}

async function findValue(data, allDates, diffDays){
    //take the pointer to first trading date (i.e. first time buy and sells occurs)
    var k=0;
    while(convertDate(data[k].Date) < allDates[0]){
        k++;
    }
    //create an array to store
    var comparableValue = [];
    let i=0;
    //push initial value (this is because the starting date might not have data value so, push the predeccessor value)
    comparableValue[i] = data[k].Close;
    if (k !== data.length - 1) {
        k++;
    }
    for(i=1; i<diffDays; i++){

        if(allDates[i] == convertDate(data[k].Date)){
            comparableValue[i] = data[k].Close;
            k++;
        }else{
            comparableValue[i] = comparableValue[i-1];  //if data is not fount then push previous data
        }
        //if data is finish then break
        if(k == data.length)  break;
    }
    //make sure the remaining array are also filled if temained
    if(k == data.length){
        i++;
        while(i<diffDays){
            comparableValue[i] = comparableValue[i-1];
            i++;
        }
    }
    return comparableValue;
}

module.exports = findComparableIndex;
