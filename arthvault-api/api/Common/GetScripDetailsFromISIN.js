const axios = require('axios');

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function GetScripDetailsFromISIN(isin, exchange = false) {
  let check_alternate = !exchange;
  exchange = exchange || 'NSE';
  let data = await GetScrip(isin, exchange);
  if(!data && check_alternate){
    data = await GetScrip(isin,'BSE');
  }

  return data;
}

async function GetScrip(isin, exchange) {
  return new Promise((resolve, reject) => {
    axios
      .get(
        `${STOCKS_EXECUTION_URL}/contract/${exchange}?info=scrip&isin=${isin}`
      )
      .then((response) => {
        const data = response.data;
        if (!data.error.code) {
          const result = data.result;
          resolve(result);
        } else {
          resolve(false);
        }
      })
      .catch((err) => {
        resolve(false);
      });
  });
}

module.exports = GetScripDetailsFromISIN;

