const sqlEsc = require("../../../exports/SqlEscape");
const { sendNotRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const findLatestClose = require('../../Common/findLatestClose');

async function BulkRebalance(req, res) { return sendNotRecovered(res, "BulkRebalance"); }

// [lines missing] 69 lines lost here.

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Uses `cash_position` (the customer's available cash, feeding post_trade_cash), whose definition was lost;
   it is not declared anywhere in the surviving code. Also depends on Rebalance (./Rebalance), itself stubbed.
   async function SingleRebalance(req, res) {
     const { account_code, capital, smallcase_id } = req.body;

     const smallcase = await GetSmallCaseData(smallcase_id);

     let rebalance_stocks = [];

     const rebalance_data = await Rebalance(
       account_code,
       smallcase,
       "",
       capital
     );

     const { stocks_buy_value, stocks_sell_value, stocks_buy_brokerage, stocks_sell_brokerage } = CalculateConfig(rebalance_data);

     const post_trade_cash = parseFloat(parseFloat(cash_position - (stocks_buy_value + stocks_buy_brokerage) + (stocks_sell_value-stocks_sell_brokerage)).toFixed(2));

     const data = {
       config: {
         stocks_buy_value,stocks_sell_value,stocks_buy_brokerage,
         stocks_sell_brokerage,post_trade_cash
       },
       stocks: rebalance_data
     }

     res.json({
       error: false,
       data: data
     });

   }
*/
async function SingleRebalance(req, res) { return sendNotRecovered(res, "SingleRebalance"); }

function CalculateConfig(stocks) {
  let stocks_buy_value = 0;
  let stocks_sell_value = 0;
  let stocks_buy_brokerage = 0;
  let stocks_sell_brokerage = 0;

  stocks.forEach((el) => {
    if (el.stockCode != "CASH" && el.stockCode != "Cash" && el.trade != 0) {
      if (el.trade >= 0) {
        stocks_buy_value =
          stocks_buy_value + Math.abs(el.tradeValue);
          stocks_buy_brokerage += el.brokerage;
      } else {
        stocks_sell_value =
          stocks_sell_value + Math.abs(el.tradeValue);
          stocks_sell_brokerage += el.brokerage;
      }
    }
  });

  stocks_buy_value = parseFloat(parseFloat(stocks_buy_value).toFixed(2));
  stocks_sell_value = parseFloat(parseFloat(stocks_sell_value).toFixed(2));
  stocks_buy_brokerage = parseFloat(parseFloat(stocks_buy_brokerage).toFixed(2));
  stocks_sell_brokerage = parseFloat(parseFloat(stocks_sell_brokerage).toFixed(2));


  return { stocks_buy_value, stocks_sell_value, stocks_buy_brokerage, stocks_sell_brokerage };
}

async function GetSmallCaseData(smallcase_id) {
  return new Promise(async (resolve, reject) => {
    let sql = `SELECT isin, stockCode, stockWeight AS targetWeight FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`;

    let smallcase = await new Promise((resolve, reject) => {
      conn.query(sql, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
    let { close } = await findLatestClose(
      smallcase.map((el) => el.isin),
      conn
    );
    smallcase.forEach((el, i) => {
      el.currentPrice = parseFloat(close[i]);
      el.targetWeight = parseFloat(el.targetWeight);
    });

    resolve(smallcase);
  });
}

module.exports = { BulkRebalance, SingleRebalance };
