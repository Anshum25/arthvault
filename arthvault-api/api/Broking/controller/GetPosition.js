const {
  ExecuteAPIRoute,
} = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");
const GetStockFromTradingSymbol = require("../../Common/GetStockFromTradingSymbol");
async function GetPosition(account_code) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = await ExecuteAPIRoute(
        account_code,
        {
          method: "GET",
          route: "NetPosition",
          auth: true,
          body: {},
          params: {},
        },
        true
      );

      if (!data || data.Status === "Fail") {
        resolve({ error: true, position: [] });
        return;
      }

      const { Response } = data;
      const { NetPositions = [] } = Response;

      if (NetPositions && Array.isArray(NetPositions)) {
        const position_promise = NetPositions.map((p) => {
          return new Promise(async (resolve, reject) => {
            const trading_symbol = p['Symbol'].trim();
            const symbol = await GetSymbolFromTradingSymbol(
              trading_symbol
            );
            resolve({
              StockCode: symbol,
              ...p,
            });
          });
        });

        Promise.all(position_promise).then((data)=>{
          resolve({ error: false, position: data });
        }).catch(()=>{
          resolve({ error: true, position: [] });
        });

      } else {
        resolve({ error: true, position: [] });
      }
    } catch (error) {
      console.log(error);
      resolve({ error: true, position: [] });
    }
  });
}
/* [missing line] */
async function GetSymbolFromTradingSymbol(trading_symbol) {
  return new Promise(async (resolve, reject) => {
    const { error, stock } = await GetStockFromTradingSymbol(trading_symbol);
    if (error) {
      resolve(trading_symbol);
    } else {
      const { symbol } = stock;
      resolve(symbol);
    }
  });
}

module.exports = GetPosition;
