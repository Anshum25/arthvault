const axios = require('axios');

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;


async function GetScripInfo(exchange, token) {

    return new Promise((resolve, reject) => {

        axios.get(`${STOCKS_EXECUTION_URL}/contract/${exchange}?info=scrip&token=${token}`)
            .then((response) => {
                const data = response.data;
                if (!data.error.code) {
                    const result = data.result;
                    resolve({
                        error: false,
                        message: 'success',
                        stock: result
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

module.exports = GetScripInfo;
