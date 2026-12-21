const sqlEsc = require("../../../exports/SqlEscape");
const GetMACustomers = require("../../Portfolios/controller/GetMACustomers");
const GetSwiftAccount = require("../../ClientInfo/GetSwiftAccount");
const { GetCustomerPortfolio } = require("../../Portfolios/controller/GetPortfolio");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const GetStockDetails = require("../../Common/GetStockDetails");

async function GetManagedHoldingsDiff(account_code, user_role_type) {
  let customers = [];

  if (user_role_type === "BROKER") {
    const { error = true, customers: cust = [] } = await GetMACustomers(
      account_code
    );
    if (error || !Array.isArray(cust) || cust.length === 0) {
      customers = [];
    } else {
      customers = cust.filter((c) => c["user_role"] == "MAC");
    }
  } else {
    customers = [{ account_code: account_code }];
  }

  const data = await CalculateHoldingDiff(customers);

  return {
    error: false,
    data,
  };
}

function CalculateHoldingDiff(customers) {
  return new Promise(async (resolve, reject) => {
    const promises = customers.map(async (c) => {
      const { account_code } = c;

      const customer_info = await GetCustomerInfo(account_code);
      const db_holdings = await GetDBHoldings(account_code);
      const file_holdings = await GetFileHoldings(account_code);

      const holdings_diff = await GetHoldingDiff(db_holdings, file_holdings);
      return {
        customer: customer_info,
        holdings: holdings_diff,
      };
    });

    const data = await Promise.all(promises).then((values) => {
      return values;
    });

    const holdings_array = data.filter((d) => d.holdings.length != 0);

    resolve(holdings_array);
  });
}

function GetCustomerInfo(account_code) {
  return new Promise(async (resolve, reject) => {
    const { error = false, data } = await GetSwiftAccount(account_code);
    if (!error) {
      let customer = {};
      const { brokers, ...rest } = data;
      if (brokers && Array.isArray(brokers) && brokers.length != 0) {
        const broker = brokers.find((b) => {
          return b["broker"] === "TIPSONS";
        });
        if (broker) {
          customer = {
            ...rest,
            broker: broker["broker"],
            trading_code: broker["trading_code"],
            cp_code: broker["cpcode"],
          };
        }
      }
      resolve(customer);
    }
    resolve(false);
  });
}

function GetDBHoldings(account_code) {
  return new Promise(async (resolve, reject) => {
    const { error = false, portfolioData = [] } = await GetCustomerPortfolio(
      account_code
    );
    if (error) {
      resolve(false);
    }

    let holdings = [];

    if (
      portfolioData &&
      Array.isArray(portfolioData) &&
      portfolioData.length > 0
    ) {
      holdings = portfolioData.map((p) => {
        return {
          symbol: p.StockCode,
          isin: p.isin,
          name: p.StockName,
          quantity: p.Quantity,
          price: p.AverageCost,
        };
      });
    }

    resolve(holdings);
  });
}

function GetFileHoldings(account_code) {
  return new Promise(async (resolve, reject) => {
    const query = `SELECT * FROM managed_holdings WHERE account_code=${sqlEsc(account_code)}`;
    try {
      const data = await ExecuteQuery(query);
      if (data && data.length > 0) {
        const holdings = data.map((d) => {
          return {
            symbol: d.symbol,
            quantity: d.quantity,
            price: d.price,
          };
        });
        resolve(holdings);
      } else {
        throw new Error("");
      }
    } catch (error) {
      resolve(false);
    }
  });
}

async function GetHoldingDiff(db_holdings, file_holdings) {
  if (
    !db_holdings ||
    !file_holdings ||
    !Array.isArray(db_holdings) ||
    !Array.isArray(file_holdings) ||
    db_holdings.length == 0 ||
    file_holdings.length == 0
  )
    return [];

  const file_symbols = file_holdings.map((f) => {
    return f["symbol"];
  });
  const extra_holdings = db_holdings
    .filter((d) => {
      return !file_symbols.includes(d["symbol"]);
    })
    .map((d) => {
      return {
        symbol: d["symbol"],
        quantity: 0,
        price: d["price"],
      };
    });

  file_holdings.push(...extra_holdings);

  const holding_promises = file_holdings.map((f) => {
    return new Promise(async (resolve, reject) => {
      const db = db_holdings.find((d) => d.symbol == f.symbol);
      if (db == undefined || db.quantity != f.quantity) {
        if (f.quantity == 0) {
          resolve(false);
        } else {
          const { error, stock } = await GetStockDetails(f.symbol);
          if (!error) {
            resolve({
              stock: stock,
              db_quantity: db?.quantity || 0,
              file_quantity: f.quantity,
              price: f.price,
            });
          } else {
            resolve(false);
          }
        }
      } else {
        resolve(false);
      }
    });
  });

  const holdings_diff = await Promise.all(holding_promises);

  return holdings_diff.filter((h) => h);
}
