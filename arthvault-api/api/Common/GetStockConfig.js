const axios = require("axios");
const { getExchangeCode, getExchangeName } = require("../../exports/MessageStructure");
const { INDEX_STOCKS } = require("../../exports/IndexStocks");

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function GetStockConfig(code) {
  return new Promise(async (resolve, reject) => {
    const stock = await GetFromIndex(code);
    if (stock) {
      resolve(stock);
      return;
    }

    let isnum = /^\d+$/.test(code);
    let exchange = "";

    if (isnum) {
      exchange = "BSE";
    } else {
      exchange = "NSE";
    }

    if (exchange === "NSE") {
      const nseresult = await GetFromNSE(code);
      resolve(nseresult);
    } else {
      const bseresult = await GetFromBSE(code);
      resolve(bseresult);
    }
  });
}

async function GetFromNSE(code) {
  return new Promise((resolve, reject) => {
    const valid_exchanges = ["NSE", "NFO", "BSE"];
    // console.log(`${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(code)}`)
    axios
      .get(`${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(code)}`)
      .then((response) => {
        const data = response.data;
        if (data.error.code == 0) {
          const result = data.result;
          let found = false;
          result.forEach((row) => {
            const { symbol = "",trading_symbol="", token, exchange } = row;
            if (
              exchange &&
              valid_exchanges.includes(exchange) && (symbol.toUpperCase() === code.toUpperCase() || trading_symbol.toUpperCase() === code.toUpperCase())
            ) {
              found = true;
              resolve({
                error: false,
                stock: {
                  code: token,
                  exchange: getExchangeCode(exchange).code,
                },
              });
            }
          });

          if (!found) {
            resolve({
              error: true,
            });
          }
        } else {
          resolve({
            error: true,
          });
        }
      })
      .catch((err) => {
        resolve({
          error: true,
        });
      });
  });
}

async function GetFromBSE(code) {
  return new Promise((resolve, reject) => {
    axios
      .get(`${STOCKS_EXECUTION_URL}/contract/BSE?info=scrip&token=${code}`)
      .then((response) => {
        const data = response.data;
        if (data.error.code == 0) {
          const result = data.result;
          if (result && result.instrument_token == code) {
            resolve({
              error: false,
              stock: {
                code: result.instrument_token,
                exchange: getExchangeName(result.exchange).code,
              },
            });
          }
        } else {
          resolve({
            error: true,
          });
        }
      })
      .catch((err) => {
        resolve({
          error: true,
        });
      });
  });
}

async function GetFromIndex(code) {
  return new Promise((resolve, reject) => {
    const stock = INDEX_STOCKS.find((s) => {
      return (
        s["name"].toUpperCase() === code.toUpperCase() ||
        s["index"].toUpperCase() === code.toUpperCase()
      );
    });

    if (stock === undefined) {
      resolve(false);
    }
    resolve({
      error: false,
      stock: {
        code: stock.token,
        exchange: stock.code,
      },
    });
  });
}

module.exports = GetStockConfig;
