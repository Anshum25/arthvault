const GetStockConfig = require('./GetStockConfig');
const GetStockFromAPI = require('./GetStockFromAPI');
const { getExchangeName } = require('../../exports/MessageStructure');


async function GetStockDetails(symbol) {

    const config = await GetStockConfig(symbol);
    if (config.error) {
        return config;
    }
    else {
        const data = await GetStockFromAPI(getExchangeName(config.stock.exchange).exchange, config.stock.code);
        return data;
    }
}

module.exports = GetStockDetails;
