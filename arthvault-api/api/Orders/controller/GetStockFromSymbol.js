const axios = require('axios');
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function GetStockFromSymbol(code) {

    // return new Promise((resolve,reject)=>{
    //     conn.query(`SELECT code,exchange FROM master_security_list_NSE WHERE symbol = '${symbol}'
    //                 UNION
    //             SELECT code,exchange FROM master_security_list_BSE WHERE symbol= '${symbol}' OR code='${symbol}'`,(error,result)=>{
    //                 if(!error && result.length > 0)
    //                 {
    //                     let row = result[0];
    //                     resolve({
    //                         error : false,
    //                         code : row.code,
    //                         exchange : row.exchange
    //                     })
    //                 }
    //                 else
    //                 {
    //                     resolve({
    //                         error : true,
    //                     })
    //                 }    
    //             });
    // })
    return new Promise(async (resolve, reject) => {
        let isnum = /^\d+$/.test(code);

        let exchange = '';

        if (isnum) {
            exchange = 'BSE';
        }
        else {
            exchange = 'NSE';
        }

        if (exchange === 'NSE') {
            const nseresult = await GetFromNSE(code);
            resolve(nseresult)
        }
        else {

            resolve({
                error: false,
                code: code,
                exchange: 'BSE'
            })
        }
    })
}

async function GetFromNSE(code) {
    console.log(code)
    return new Promise((resolve, reject) => {
        axios.get(`${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(code)}`)
            .then((response) => {
                const data = response.data;
                if (data.error.code == 0) {
                    const result = data.result;

                    // console.log(result)

                    result.forEach((row) => {
                        if (row.exchange && row.exchange === 'NSE' && row.symbol === code) {
                            resolve({
                                error: false,
                                code: row.token,
                                exchange: 'NSE'
                            })
                        }
                    })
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
