const { getExchangeName } = require('../../exports/MessageStructure');
const GetScripInfo = require('./GetScripInfo');
const GetStockConfig = require('./GetStockConfig');

async function GetScripDetails(symbol) {
    return new Promise(async (resolve, reject) => {
        const config = await GetStockConfig(symbol);
        if (config.error) {
            resolve({ error: true })
        }
        else {
            let { exchange, code } = config.stock;
            exchange = getExchangeName(exchange).exchange;
            const data = GetScripInfo(exchange, code);
            resolve(data);
        }
    })
}

module.exports = GetScripDetails;
