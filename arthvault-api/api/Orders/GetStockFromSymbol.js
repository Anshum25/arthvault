const { conn } = require('../../connection/index');
const Axios = require('axios');
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;


async function GetStockFromSymbol(symbol)
{
   
    return new Promise((resolve,reject)=>{
        const config = {
            method: 'get',
            url: `${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(symbol)}}`,
            headers: { }
        };

        if(symbol !== '')
        {
            Axios(config)
            .then(function (response) {
                const data = response.data.result;
                if(data && data.length > 0)
                    for(let i=0; i<data.length; i++){
                        if (data[i].exchange == "NSE" && data[i].symbol == symbol) {
                            resolve({
                                code : data[0].token,
                                exchange : data[0].exchange
                            });
                            return
                        }
                    }
                else
                    resolve({
                        code : symbol,
                        exchange : 'BSE'
                    })
            })
        }
        else
            resolve(null)
    })
}


module.exports = GetStockFromSymbol;
