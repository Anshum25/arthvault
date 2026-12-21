const axios = require('axios');
const { getExchangeName } = require('../../exports/MessageStructure');

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;


async function GetStockFromAPI(exchange, token) {
    return new Promise((resolve, reject) => {

        axios.get(`${STOCKS_EXECUTION_URL}/contract/${exchange}?info=scrip&token=${token}`)
            .then((response) => {
                const data = response.data;
                if (!data.error.code) {
                    const result = data.result;
                    resolve({
                        error: false,
                        message: 'success',
                        stock: {
                            ...result,
                            company: result.company_name,
                            code: result.instrument_token,
                            exchange: getExchangeName(result.exchange),
                            ric_code: result.symbol,
                            nse_code: result.symbol,
                            bse_code: exchange === 'NSE' ? result.alternate_token : result.instrument_token,
                            name: result.company_name,
                            industry: ''
                        }
                    });
                }
                else {
                    resolve({
                        error: true
                    })
                }
            }).catch((err) => {
                resolve({
                    error: true
                })
            })
    })
}

module.exports = GetStockFromAPI;
