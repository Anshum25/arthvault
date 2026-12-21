// Escaped IN (...) list; an empty list becomes NULL, which matches nothing (IN () is a syntax error).
const SqlInList = (v) => { const a = Array.isArray(v) ? v : [v]; return a.length ? a.map(sqlEsc).join(",") : "NULL"; };
const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const GetCashPosition = require("../../ClientInfo/GetCashPosition");
const GetHoldings = require("../../Broking/controller/GetHoldings");
const getBulkOrderBook = require("./getBulkOrderBook");

/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetDBPortfolio(account_codes = []) { notRecovered("GetDBPortfolio"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetAPIPortfolio(account_codes = []) {
  let total_holdings = [];

  const promises = account_codes.map(async (account_code) => {
    const { error, holdings = [] } = await GetHoldings(account_code);
    if (error) {
      return [];
    }
    return holdings;
  });

  await Promise.all(promises)
    .then((values) => {
      values.map((value) => {
        total_holdings.push(...value);
      });
    })
    .catch(() => {
      // Pre-existing bug in the original code (not a recovery gap): GetAPIPortfolio is not a
      // Promise executor, so "resolve" does not exist here and this line throws a ReferenceError.
      // eslint-disable-next-line no-undef
      resolve({ portfolioData: [], sum: false });
    });

  // const { error, holdings = [] } = await GetHoldings(account_code);
  // if (error) {
  //   const sum = await FindAPISum([account_code], []);
  //   return {
  //     portfolioData: [],
  //     sum: sum,
  //   };
  // }

  const holdings = await MergeAPIHoldings(total_holdings);

  const portfolio_data = await MakeAPIPortfolio(holdings);
  const sum = await FindAPISum(account_codes, portfolio_data);

  portfolio_data.sort(compare);

  return {
    portfolioData: portfolio_data,
    sum: sum,
  };
}

async function GetCustomerPortfolio(account_code) {
  const account = await GetAccountDetails(account_code);
  if (account.error) {
    return {
      error: true,
    };
  } else {
    const broker = account.data.broker;

    if (broker === "CHOICE") {
      const data = await GetAPIPortfolio([account_code]);
      return data;
    } else {
      const data = await GetDBPortfolio([account_code]);
      return data;
    }
  }
}

async function GetBulkPortfolio(account_codes) { notRecovered("GetBulkPortfolio"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function MakeAPIPortfolio(holdings) {
  if (!holdings || !Array.isArray(holdings) || holdings.length === 0) {
    return [];
  }

  const total_portfolio_value = holdings.reduce((a, b) => {
    return a + b["Qty"] * (b["ClosePrice"] / 100);
  }, 0);

  const portfolio = holdings.map((h) => {
    const { StockCode, Isin, SecName, Qty, AvgBuyPrice, ClosePrice } = h;

    const current_price = FormatFloatValue(ClosePrice / 100);
    const cost_value = FormatFloatValue(Qty * AvgBuyPrice);
    const current_value = FormatFloatValue(Qty * current_price);

    const portfolio_weight = FormatFloatValue(
      (100 * current_value) / total_portfolio_value
    );
    const total_return = FormatFloatValue(
      (current_value / cost_value - 1) * 100
    );

    return {
      StockCode: StockCode,
      isin: Isin,
      StockName: SecName,
      Quantity: Qty,
      AverageCost: AvgBuyPrice,
      CostValue: cost_value,
      CurrentPrice: current_price,
      CurrentValue: current_value,
      LastClose: current_price,
      LastValue: current_value,
      PortfolioWeight: portfolio_weight,
      TotalReturn: total_return,
    };
  });

  return portfolio;
}

async function MakeDBPortfolio(
  account_codes,
  map,
  isin,
  close_array,
  stockCode,
  totalQuantity,
  totalCost,
  averageCost,
  xirrArray
) { notRecovered("MakeDBPortfolio"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function MakeBulkPortfolio(portfolio, sum) { notRecovered("MakeBulkPortfolio"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function MergeAPIHoldings(holdings) {
  if (!holdings || !Array.isArray(holdings) || holdings.length === 0) return [];

  let merge_holdings = [];

  holdings.forEach((h) => {
    const index = merge_holdings.findIndex((hold) => hold.Isin === h.Isin);
    if (index != -1) {
      const current_holding = merge_holdings[index];
      const new_holding = {
        ...current_holding,
        Qty: current_holding["Qty"] + h["Qty"],
        AvgBuyPrice: FormatFloatValue(
          (current_holding["Qty"] * current_holding["AvgBuyPrice"] +
            h["Qty"] * h["AvgBuyPrice"]) /
            (current_holding["Qty"] + h["Qty"])
        ),
      };
      merge_holdings[index] = new_holding;
    } else {
      merge_holdings.push(h);
    }
  });

  return merge_holdings;
}

async function GetCumulativeCharges(account_codes) {
  const account_code_string = SqlInList(account_codes);

  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM broker_config WHERE account_code IN (${account_code_string})`;
    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        const cumulative_brokerage = result.reduce((a, b) => {
          return a + parseFloat(b["brokerage"]);
        }, 0);
        resolve({
          brokerage: cumulative_brokerage / result.length,
        });
      } else {
        resolve(false);
      }
    });
  });
}

async function FindDBSum(account_codes, portfolioData) { notRecovered("FindDBSum"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function FindAPISum(account_codes, portfolioData) { notRecovered("FindAPISum"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function FindInvestmentAmount(account_codes, cost_value) {
  const brc_accounts_string = account_codes
    .filter((a) => a.includes("BRC"))
    .map((a) => `"${a}"`)
    .join(",");
  const mac_accounts_string = account_codes
    .filter((a) => a.includes("MAC"))
    .map((a) => `"${a}"`)
    .join(",");

  return new Promise(async (resolve, reject) => {
    let total_investment = 0;

    if (brc_accounts_string !== "") {
      let broking_investment = await FindBrokingInvestment(
        account_codes.filter((a) => a.includes("BRC"))
      );
      total_investment += broking_investment;
    }

    if (mac_accounts_string !== "") {
      let managed_investment = await FindManagedInvestment(mac_accounts_string);
      total_investment += managed_investment;
    }

    resolve(total_investment);
  });
}

async function FindBrokingInvestment(account_codes) {
  var { data, isin } = await getBulkOrderBook(conn, account_codes);

  let investment_cost = 0;
  isin.forEach((element, i) => {
    const { total_quantity, average_cost } = find(element, data, false);

    if (total_quantity != 0) {
      investment_cost += total_quantity * average_cost;
    }
  });

  return investment_cost;
}

async function FindManagedInvestment(account_code_string) {
  return new Promise((resolve, reject) => {
    const managed_sql = `SELECT SUM(T1.TOTAL_INVESTMENT) AS INVESTMENT FROM frontend_cash_managed AS T1
      JOIN(
        SELECT ACCOUNT_CODE,BEGINNING_INTERNAL_CASH,TOTAL_INVESTMENT,MAX(TIMESTAMP) AS TIMESTAMP FROM frontend_cash_managed GROUP BY ACCOUNT_CODE
      ) AS T2
      ON T1.ACCOUNT_CODE = T2.ACCOUNT_CODE AND T1.TIMESTAMP = T2.TIMESTAMP WHERE T1.ACCOUNT_CODE IN (${account_code_string})`;

    conn.query(managed_sql, (err, result) => {
      if (err || result.length === 0) {
        resolve(0);
      } else {
        let investment = result[0]["INVESTMENT"]
          ? parseFloat(result[0]["INVESTMENT"])
          : 0;
        resolve(investment);
      }
    });
  });
}

function CumulativeCashPosition(account_codes) {
  return new Promise((resolve, reject) => {
    if (account_codes.length === 0) {
      resolve({ error: true });
    } else {
      const promises = account_codes.map(async (account_code) => {
        const cash_data = await GetCashPosition(account_code);
        return {
          account_code: account_code,
          cash_data: cash_data,
        };
      });

      let cash_position = 0;
      Promise.all(promises)
        .then((values) => {
          cash_position = values.reduce((a, b) => {
            return a + b.cash_data.cash;
          }, 0);
          const cash_position_virtual = values.reduce((a, b) => {
            return a + b.cash_data.cash_virtual;
          }, 0);
          const mac_cash = values
            .filter((v) => v.account_code.includes("MAC"))
            .reduce((a, b) => {
              return a + b.cash_data.cash;
            }, 0);
          resolve({ cash_position, cash_position_virtual, mac_cash });
        })
        .catch(() => {
          resolve({ error: true });
        });
    }
  });
}

function FindTotalQuantity(isin, data, isin_close_map) {
  var totalQuantity = [];
  var totalCost = [];
  var averageCost = [];
  var newISIN = [];
  var xirrArray = [];

  isin.forEach((element, i) => {
    const close = isin_close_map[element];
    const { total_quantity, total_cost, average_cost, xirr } = find(
      element,
      data,
      close
    );

    if (total_quantity != 0) {
      newISIN.push(element);
      totalQuantity.push(total_quantity);
      totalCost.push(total_cost);
      averageCost.push(average_cost);
      xirrArray.push(xirr);
    }
  });

  return { newISIN, totalQuantity, totalCost, averageCost, xirrArray };
}

function find(isin, originalData, currentPrice) { notRecovered("find"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function RemoveZeroTrxn(data) {
  for (var i = 0; i < data.length; i++) {
    if (data[i].trxnPrice == 0) {
      const { totalQuantity, averageCost } = FindAverageToRemoveZero(
        data,
        i,
        data[i].isin
      );
      //find multiplication index
      var multiIndex;
      if (data[i].Side == "Buy")
        multiIndex =
          (totalQuantity +
            parseInt(data[i].Quantity.toString().split(",").join(""))) /
          totalQuantity;
      else
        multiIndex =
          (totalQuantity -
            parseInt(data[i].Quantity.toString().split(",").join(""))) /
          totalQuantity;
      //change the lower index value
      for (var j = 0; j < i; j++) {
        if (data[j].isin == data[i].isin) {
          data[j].trxnPrice = parseFloat(
            parseFloat(data[j].trxnPrice) / multiIndex
          )
            .toFixed(2)
            .toString();
        }
      }
      data[i].trxnPrice = parseFloat(averageCost / multiIndex)
        .toFixed(2)
        .toString();
    }
  }
  return data;
}

function FindAverageToRemoveZero(originalData, i, element) {
  //create a duplicate to perforem so that original is not affected
  var data = JSON.parse(JSON.stringify(originalData));
  for (var k = 0; k < i; k++) {
    //if comma is there
    var sell = parseInt(data[k].Quantity.toString().split(",").join(""));
    if (data[k].Side == "Sell" && sell != 0 && data[k].isin == element) {
      for (var j = 0; j < k; j++) {
        var buy = parseInt(data[j].Quantity.toString().split(",").join(""));
        if (data[j].Side == "Buy" && buy != 0 && data[k].isin == element) {
          if (buy >= sell) {
            buy -= sell;
            sell = 0;
            data[j].Quantity = buy;
            data[k].Quantity = sell;
          } else if (buy < sell) {
            sell -= buy;
            buy = 0;
            data[j].Quantity = buy;
            data[k].Quantity = sell;
          }
        }
      }
    }
  }

  //find average and total quantity
  var totalCost = 0,
    totalQuantity = 0;
  for (var j = 0; j < i; j++) {
    if (data[j].isin == element) {
      totalCost +=
        parseInt(data[j].Quantity.toString().split(",").join("")) *
        parseFloat(FormatTrxnPrice(data[j].trxnPrice));
      totalQuantity += parseInt(
        data[j].Quantity.toString().split(",").join("")
      );
    }
  }
  var averageCost = parseFloat(
    totalCost / totalQuantity.toString().split(",").join("")
  ).toFixed(2);
  return { totalQuantity, averageCost };
}

function FormatFloatValue(value, precision = 2) {
  return parseFloat(parseFloat(value).toFixed(precision)).toFixed(precision);
}

function FormatTrxnPrice(price) {
  if (price == "" || price == undefined || isNaN(price)) {
    return 0;
  } else {
    return price;
  }
}

function compare(a, b) {
  const portA = a.CurrentValue;
  const portB = b.CurrentValue;

  return portB - portA;
}

module.exports = { GetCustomerPortfolio, GetBulkPortfolio };
