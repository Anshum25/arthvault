const { notRecovered } = require("../../../exports/NotRecovered");
const { GetBulkPortfolio } = require("./GetPortfolio");

/* [missing line] */
async function GetSectorData(account_codes) {
  let {
    error: portfolio_error = false,
    portfolioData: portfolio,
    sum: config,
  } = await GetBulkPortfolio(account_codes);

  if (
    portfolio_error ||
    !portfolio ||
    !Array.isArray(portfolio) ||
    portfolio.length === 0
  ) {
    return { marketCapTable: [], industryTable: [] };
  }

  const { cashValue: cash } = config;

  portfolio.unshift({
    StockCode: "CASH",
    isin: "CASH",
    StockName: "CASH",
    Quantity: cash,
    AverageCost: 1,
    CostValue: cash,
    CurrentPrice: 1,
    CurrentValue: cash,
  });

  const industry_market = await GetIndustryMarketCap(portfolio);

  const { industry_table, market_cap_table } =
    await GenerateIndustryMarketCapTable(industry_market);

  return { marketCapTable: market_cap_table, industryTable: industry_table };
}

async function GetSector(account_code, portfolioName = "") {
  const data = await GetSectorData([account_code]);
  return data;
}

async function GetBulkSector(account_codes) {
  console.log("sector account_codes",account_codes)
  const data = await GetSectorData(account_codes);
  console.log(data)
  return data;
}

async function GetIndustryMarketCap(portfolio) { notRecovered("GetIndustryMarketCap"); }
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

function GetMarketCapLabel(industry_market_obj, symbol, close) {
    if (!symbol || symbol.toUpperCase() === "CASH") {
      return "CASH";
    } else if (industry_market_obj.hasOwnProperty([symbol])) {
      const { market_cap, current_price, industry } =
        industry_market_obj[symbol];
      const market_cap_value = GetCurrentMarketCap(
        market_cap,
        current_price,
        close
      );
      if (industry === "ETF") {
        return "ETF";
      } else if (market_cap_value <= 0) {
        return "OTHERS";
      } else if (market_cap_value > 0 && market_cap_value <= 50000000000) {
        return "SMALL CAP";
      } else if (
        market_cap_value > 50000000000 &&
        market_cap_value <= 200000000000
      ) {
        return "MID CAP";
      } else if (market_cap_value >= 200000000000) {
        return "LARGE CAP";
      }
    } else {
      return "OTHERS";
    }
  }

function GetIndustry(industry_market_obj, symbol) {
    if (industry_market_obj.hasOwnProperty([symbol])) {
      return industry_market_obj[symbol]["industry"];
    } else if (symbol && symbol.toUpperCase() === "CASH") {
      return "CASH";
    } else {
      return "OTHERS";
    }
  }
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
async function GenerateIndustryMarketCapTable(industry_market) { notRecovered("GenerateIndustryMarketCapTable"); }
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
function compare(a, b) {
  const portA = parseFloat(a.value);
  const portB = parseFloat(b.value);

  return portB - portA;
}

module.exports = { GetSector, GetBulkSector };
