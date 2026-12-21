const { notRecovered } = require("../../../exports/NotRecovered");
const GetStockPriceLive = require('../../Common/GetStockPriceLive');
const GetBrokingCharges = require('../../ClientInfo/GetBrokingCharges');

// [lines missing] imports lost here; GetPortfolio (../../Portfolios/controller/Portfolio) is only used by the
// stubbed Rebalance below.

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Uses CASH_BUFFER (a percentage applied to capital) whose definition was lost and is not defined
   anywhere in the codebase; its value cannot be restored without guessing, so Rebalance is stubbed.
   async function Rebalance(account_code, smallcase, portfolioName, capital) {


   //   capital = 200000;

     let portfolio = await GetPortfolio(portfolioName, account_code);

     const { portfolioData, sum } = portfolio;

     const { currentValueSum = 0 } = sum;

     let data = buildPortfolio(smallcase, portfolioData);

     data[0].totalQuantity = parseFloat(capital);

     data = await checkUpdatedPrice(data);
     data = findTargetStock(data, capital);

     capital = capital - (parseFloat(currentValueSum) * (CASH_BUFFER / 100));

     if (capital <= 0) { capital = 0;}

     data = RebalanceBuyTrades(data, capital);
     data = RearrangeStocks(data);
     data = await AddBrokerage(account_code,data);

     return data;
   }
*/
async function Rebalance(account_code, smallcase, portfolioName, capital) { notRecovered("Rebalance"); }

function buildPortfolio(smallcase, portfolio) {
  //find unique stockCode;
  let stockCode1 = smallcase.map((el) => el.stockCode);
  let stockCode2 = portfolio.map((el) => el.StockCode);
  const stockCode = Array.from(new Set(stockCode1.concat(stockCode2)));

  const data = [];

  stockCode.forEach((el, i) => {
    let p = portfolio.filter((d) => d.StockCode == el);
    let s = smallcase.filter((d) => d.stockCode == el);

    data.push({
      stockCode: el,
      StockCode: el,
      StockName: p.length > 0 ? p[0].StockName : "",
      isin: p.length > 0 ? p[0].isin : s[0].isin,
      totalQuantity: p.length > 0 ? p[0].Quantity : 0,
      targetWeight: s.length > 0 ? s[0].targetWeight : 0,
      currentPrice: p.length > 0 ? p[0].CurrentPrice : s[0].currentPrice,
    });
  });

  return data;
}

async function checkUpdatedPrice(data) {
  const promises = data.map(async (d, i) => {
    const code = d.stockCode;
    if (code === "CASH") {
      data[i].currentPrice = 1;
    } else {
      const live_price = await GetStockPriceLive(code);
      if (live_price && !live_price.error) {
        data[i].currentPrice = live_price.closevalue;
        data[i].StockName = live_price.name;
      }
    }
  });

  await Promise.all(promises);

  return data;
}

async function AddBrokerage(account_code,data) {
  const promises = data.map(async (d, i) => {
    const {stockCode,currentPrice,trade,tradeValue} = d;
    if (stockCode === "CASH") {
      data[i].brokerage = 0;
    } else {
      const side = trade >= 0 ? 'B' : 'S';
      const brokerage_data = await GetBrokingCharges(account_code,stockCode,side,Math.abs(trade),currentPrice);
      if (brokerage_data) {
        const broking_charges = brokerage_data['total_charges'];
        data[i].brokerage = broking_charges;
        data[i].totalTradeValue = tradeValue + broking_charges;
      }
    }
  });

  await Promise.all(promises);

  return data;
}

function findTargetStock(data, capital) { notRecovered("findTargetStock"); }

// [lines missing] 51 lines lost here.

function RebalanceBuyTrades(data, capital) { notRecovered("RebalanceBuyTrades"); }

// [lines missing] 93 lines lost here.

function RearrangeStocks(data) {
  let updated_data = [];
  let sell_trades = data.filter((d) => {
    return d.stockCode === "CASH" || d.trade < 0;
  });

  let buy_trades = data.filter((d) => {
    return d.stockCode !== "CASH" && d.trade > 0;
  });

  updated_data = [...sell_trades, ...buy_trades];
  return updated_data;
}

module.exports = { Rebalance };
