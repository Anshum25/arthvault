const GetStockConfig = require('./GetStockConfig');
const GetStockFromAPI = require('./GetStockFromAPI');
const { getExchangeName } = require('../../exports/MessageStructure');


async function FindStockName(conn, newData) {

    for (let i = 0; i < newData.length; i++) {

        if (newData[i].StockCode !== 'CASH') {
            const stockconfig = await GetStockConfig(newData[i].StockCode);


            if (!stockconfig.error) {
                const stockdetails = await GetStockFromAPI(getExchangeName(stockconfig.stock.exchange).exchange, stockconfig.stock.code);
                if (!stockdetails.error) {
                    newData[i].StockName = stockdetails.stock.company
                }
            }
        }
        else {
            newData[i].StockName = newData[i].StockCode;
        }


    }


    // console.log(newData)
    return newData;
}

module.exports = {FindStockName}
