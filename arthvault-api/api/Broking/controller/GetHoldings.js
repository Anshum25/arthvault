const {
  ExecuteAPIRoute,
} = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");
const GetStockFromTradingSymbol = require("../../Common/GetStockFromTradingSymbol");
async function GetHoldings(account_code) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = await ExecuteAPIRoute(
        account_code,
        {
          method: "GET",
          route: "Holdings",
          auth: true,
          body: {},
          params: {},
        },
        true
      );


      if (!data || data.Status === "Fail" || data.Response === null) {
        resolve({ error: true, holdings: [] });
        return;
      }

      const { Response } = data;
      const { lDictStockViewHoldingData = false } = Response;

      if (lDictStockViewHoldingData) {
        const holdings_promise = Object.keys(lDictStockViewHoldingData).map(
          (isin) => {
            return new Promise(async (resolve, reject) => {
              const trading_symbol = lDictStockViewHoldingData[isin]["Symbol"];
              const symbol = await GetSymbolFromTradingSymbol(
                isin,
                trading_symbol
              );
              resolve({
                Isin: isin,
                StockCode: symbol,
                ...lDictStockViewHoldingData[isin],
              });
            });
          }
        );

        Promise.all(holdings_promise).then((data)=>{
          resolve({ error: false, holdings: data });
        }).catch(()=>{
          resolve({ error: true, holdings: [] });
        });

      } else {
        resolve({ error: true, holdings: [] });
      }
    } catch (error) {
      console.log(error);
      resolve({ error: true, holdings: [] });
    }
  });
}
/* [missing line] */
async function GetSymbolFromTradingSymbol(isin, trading_symbol) {
  return new Promise(async (resolve, reject) => {
    const { error, stock } = await GetStockFromTradingSymbol(trading_symbol);
    if (error) {
      resolve(trading_symbol);
    } else {
      const { symbol, isin: api_isin } = stock;
      if (isin === api_isin) {
        resolve(symbol ? symbol : trading_symbol);
      } else {
        resolve(trading_symbol);
      }
    }
  });
}

module.exports = GetHoldings;
