const axios = require('axios');

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function GetStockFromTradingSymbol(trading_symbol) {
    return new Promise((resolve, reject) => {

        let symbol = trading_symbol.split("-")[0];
        axios.get(`${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(symbol)}`)
            .then((response) => {
                const data = response.data;
                if (data.error.code == 0) {
                    const result = data.result;

                    let found = false;
                    result.forEach((row) => {
                        if (row.exchange && row.trading_symbol === trading_symbol) {
                            found = true;
                            resolve({
                                error: false,
                                stock: row
                            })
                        }
                    });

                    if (!found) {
                        resolve({
                            error: true
                        })
                    }
                }
                else {
                    resolve({
                        error: true,
                    })
                }
            }).catch((err) => {
                resolve({
                    error: true,
                })
            })
    })
}

module.exports = GetStockFromTradingSymbol;
