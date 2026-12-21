const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered, sendNotRecovered, NotRecoveredError } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const { convertDate } = require("../../Common/conversionOfDate");
const findLatestClose = require("../../Common/findLatestClose");
/* [missing line] */
async function FetchSmallCaseDetails(req, res, next) {
  const account_code = req.super_user_code;
  let sql = `SELECT * FROM smallCase_portfolios_details WHERE account_code=${sqlEsc(account_code)} ORDER BY createdDate`;
  let details = await new Promise((resolve, reject) => {
    conn.query(sql, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });

  for (let el of details) {
    el.pName = el.pName;
    el.rebalancing_frequency = el.rebalancing_frequency.split("_").join(" ");
  }
  res.send({ details });
}
/* [missing line] */
async function FetchBackTestResult(req, res, next) {
  const { smallcase_id } = req.body;
  let sql = `SELECT indexValue, Date AS date FROM smallCase_backtest_results WHERE smallcase_id=${sqlEsc(smallcase_id)} ORDER BY Date`;
  let datas = await new Promise((resolve, reject) => {
    conn.query(sql, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
  datas.forEach((el) => {
    el.date = convertDate(el.date);
  });

  // FetchSmallCaseStocks (stocks + cash weight of the strategy) was lost: without it the
  // response is incomplete, so the route answers 501 until it is rebuilt.
  let cash_weight, stocks;
  try {
    ({ cash_weight, stocks } = await FetchSmallCaseStocks(smallcase_id));
  } catch (e) {
    if (e instanceof NotRecoveredError) return sendNotRecovered(res, "FetchSmallCaseStocks");
    throw e;
  }

  res.send({ cash_weight, datas, stocks });
}
/* [missing line] */
function GetCurrentMarketCap(market_cap, current_price, close) {
  market_cap = market_cap ? parseFloat(market_cap) : false;
  current_price = current_price ? parseFloat(current_price) : false;
  close = close ? parseFloat(close) : false;

  if (market_cap && current_price && close) {
    const shares = market_cap / current_price;
    return shares * close;
  } else {
    return -100000;
  }
}
/* [missing line] */
function GetMarketCapLabel(market_cap, industry) {
  if (industry === "ETF") {
    return "ETF";
  } else if (market_cap <= 0) {
    return "OTHERS";
  } else if (market_cap > 0 && market_cap <= 50000000000) {
    return "SMALL CAP";
  } else if (market_cap > 50000000000 && market_cap <= 200000000000) {
    return "MID CAP";
  } else if (market_cap >= 200000000000) {
    return "LARGE CAP";
  }
}
/* [missing line] */
async function FetchSmallCaseStocks(smallcase_id) { notRecovered("FetchSmallCaseStocks"); }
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
async function GetStrategyCharts(isin_array) {
  const isin_string = isin_array.map((i) => sqlEsc(i)).join(",");

  let sql =
    "SELECT T2.market_cap,T2.current_price,T1.`Company Name` AS name,T1.Industry AS industry FROM NSE_500_stockList AS T1 RIGHT JOIN fundamental_data_screener_market AS T2 ON T1.`ISIN Code` = T2.isin WHERE T2.isin IN(" +
    isin_string +
    ")";

  let results = await new Promise((resolve, reject) => {
    conn.query(sql, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });

  let { close, stockCode } = await findLatestClose(isin_array, conn);

  const final_results = [];
  results.map((r, index) => {
    r["stock_code"] = index < stockCode.length ? stockCode[index] : "";
    const market_cap = GetCurrentMarketCap(
      r["market_cap"],
      r["current_price"],
      close[index]
    );
    r["market_cap_label"] = GetMarketCapLabel(market_cap, r["industry"]);
    final_results.push(r);
  });

  return final_results;
}

// The rest of this file's exports were lost; only the handler the main router wires by
// name is exported here.
module.exports = { FetchBackTestResult };
