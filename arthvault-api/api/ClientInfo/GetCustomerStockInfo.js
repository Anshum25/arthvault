const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const GetUserCredentials = require("./GetUserCredentials");
const GetAccountDetails = require("./GetAccountDetails");
const GetHoldings = require("../Broking/controller/GetHoldings");
const GetPortfolio = require("../Portfolios/controller/Portfolio");

async function GetCustomerStockInfo(account_code, stocks) {
  return new Promise(async (resolve, reject) => {
    const broker = await GetBroker(account_code);
    console.log(broker);

    if (broker === "CHOICE") {
      const data = await GetBrokingAPI(account_code, stocks);
      resolve(data);
    } else {
      const data = await GetBrokingDB(account_code, stocks);
      resolve(data);
    }
  });
}

async function GetIndividualQuantity(account_code, stockcode) {
  return new Promise(async (resolve, reject) => {
    const userdata = await GetUserCredentials(account_code);
    if (!userdata.error) {
      const clientid = userdata.userrecord["trading_code"];
      const sql = `SELECT SUM(IF(Side='Buy',Quantity,-1*Quantity)) AS quantity FROM order_book WHERE ClientID=${sqlEsc(clientid)} AND stockCode=${sqlEsc(stockcode)} AND Status='Complete'`;
      conn.query(sql, (err, result) => {
        if (!err && result.length > 0) {
          resolve({
            error: false,
            quantity: result[0]["quantity"] ? result[0]["quantity"] : 0,
          });
        } else {
          resolve({
            error: true,
          });
        }
      });
    } else {
      resolve({
        error: true,
      });
    }
  });
}

async function GetBrokingAPI(account_code, stocks) {
    return new Promise(async (resolve,reject)=>{
        const {error,holdings} = await GetHoldings(account_code);
        if(holdings.length === 0){
            resolve(stocks);
            return;
        }

        const filtered = holdings.filter((r) => r.Qty > 0);
        let mergedarr = [];

        stocks.forEach((stock) => {
        let quantity = 0;
        let avg_buy_value = 0;
        let total_returns = 0;
        let order_index = filtered.findIndex((f) => f.StockCode == stock.symbol);
        if (order_index != -1) {
            const {Qty,AvgBuyPrice,ClosePrice,PriceDivisor} = filtered[order_index];
            const TotalReturn = (((ClosePrice/PriceDivisor)/AvgBuyPrice)-1)*100;
            quantity = Qty;
            avg_buy_value = AvgBuyPrice;
            total_returns = parseFloat(TotalReturn).toFixed(2);
        }

        mergedarr.push({
            ...stock,
            quantity,avg_buy_value,total_returns:parseFloat(total_returns)
        });
        });
        resolve(mergedarr);

    })
}

async function GetBrokingDB(account_code, stocks) {
  return new Promise(async (resolve, reject) => {

    const { portfolioData:result } = await GetPortfolio("", account_code);

    if (!result || !Array.isArray(result) ||result.length === 0) {
      resolve(stocks);
      return;
    }

    const filtered = result.filter((r) => r.Quantity > 0);
    let mergedarr = [];

    stocks.forEach((stock) => {
      let quantity = 0;
      let avg_buy_value = 0;
      let total_returns = 0;
      let order_index = filtered.findIndex((f) => f.StockCode == stock.symbol);
      if (order_index != -1) {
        const {Quantity,AverageCost,TotalReturn} = filtered[order_index];
        quantity = Quantity;
        avg_buy_value = AverageCost;
        total_returns = TotalReturn;
      }

      mergedarr.push({
        ...stock,
        quantity,avg_buy_value,total_returns:parseFloat(total_returns)
      });
    });
    resolve(mergedarr);
  });
}

async function GetBroker(account_code) {
  const account_details = await GetAccountDetails(account_code);

  if (!account_details || account_details?.error) {
    return false;
  }

  const broker = account_details["data"]["broker"];

  return broker;
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetCustomerStockInfo;
module.exports.GetCustomerStockInfo = GetCustomerStockInfo;
module.exports.GetIndividualQuantity = GetIndividualQuantity; // used by WatchList/watchlist.js
