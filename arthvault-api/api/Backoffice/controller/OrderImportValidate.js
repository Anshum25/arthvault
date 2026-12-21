const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const Axios = require("axios");
const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;
async function OrderImportValidate(req, res, next) {
  const { data } = req.body;
  let newData = [];
  let verified = await checkStockCode(conn, data, newData);

  res.send({
    portfolio: verified.newData,
    unverifiedStock: verified.unverifiedStock,
  });
}
/* [missing line] */
async function checkStockCode(conn, data, newData) { notRecovered("checkStockCode"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function getStockExchangeCodeFromAPI(StockCode) {
  return new Promise((resolve, reject) => {
    const config = {
      method: "get",
      url: `${STOCKS_EXECUTION_URL}/search?key=${encodeURIComponent(
        StockCode
      )}`,
      headers: {},
    };

    if (StockCode !== "") {
      Axios(config)
        .then(function (response) {
          let suggestions = [];
          const data = response.data.result;
          if (data && data.length > 0)
            for (let i = 0; i < data.length; i++) {
              if (data[i].exchange == "NSE" && data[i].symbol == StockCode) {
                resolve(data[i].token);
                return;
              }
            }
          else resolve(null);
        })
        .catch((error) => {
          console.log("err");
        });
    } else resolve(null);
  });
}
/* [missing line] */
async function getScripDetailsFromAPI(exchange, token) {
  return new Promise((resolve, reject) => {
    const config = {
      method: "get",
      url: `${STOCKS_EXECUTION_URL}/contract/${exchange}?info=scrip&token=${token}`,
      headers: {},
    };

    if (token !== "") {
      Axios(config)
        .then(function (response) {
          const data = response.data.result;
          if (data) {
            resolve({
              company_name: data["company_name"],
              tick_size: data["tick_size"],
              higher_circuit_limit: data["higher_circuit_limit"],
              lower_circuit_limit: data["lower_circuit_limit"],
            });
          } else
            resolve({
              company_name: null,
              tick_size: null,
              higher_circuit_limit: null,
              lower_circuit_limit: null,
            });
        })
        .catch((error) => {
          console.log("err");
        });
    } else
      resolve({
        company_name: null,
        tick_size: null,
        higher_circuit_limit: null,
        lower_circuit_limit: null,
      });
  });
}

module.exports = OrderImportValidate;
