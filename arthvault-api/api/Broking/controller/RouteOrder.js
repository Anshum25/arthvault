const { notRecovered } = require("../../../exports/NotRecovered");
const brand = require("../../../config/brand");
const PlaceOrder = require("../../Orders/controller/PlaceOrder");
const GetUserOrders = require("./GetUserOrders");
const ExecuteBulkOrder = require("../../Orders/controller/ExecuteBulkOrder");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const SendEmail = require("../../Common/SendEmail");
const CustomerOrderEmail = require("../../Templates/EmailTemplates/CustomerOrderEmail");
const { TitleCase } = require("../../../exports/Utils");
async function RouteOrder(internal_code, account_code, stocks) {
  const { error, user_order_id = false } = await PlaceOrder(
    internal_code,
    account_code,
    stocks,
    "Bulk"
  );

  if (error) {
    return {
      error: true,
    };
  }

  const { error: order_error, data } = await GetUserOrders(
    "CUSTOMER",
    account_code
  );

  if (order_error) {
    return {
      error: true,
    };
  }

  const orders = await GenerateOrders(
    account_code,
    data,
    stocks,
    user_order_id
  );

  const execution_result = await ExecuteBulkOrder(account_code, orders);

  console.log("EXECUTION RESULT => ", execution_result);

  const { error: account_error, data: account_data } = await GetAccountDetails(
    account_code
  );

  if (account_error) {
    return;
  } else {
    await SendOrderEmail(account_data, user_order_id, orders);
  }

  return {
    error: false,
    user_order_id: user_order_id,
  };
}
/* [missing line] */
async function GenerateOrders(account_code, data, stocks, user_order_id) { notRecovered("GenerateOrders"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function GetAlgoConfig(account_code, stocks, data) {
  if (!Array.isArray(stocks) || stocks.length == 0) return false;
  const stock_data = stocks.find((s) => {
    return (
      account_code == data["accountCode"] &&
      s["StockCode"] == data["stockCode"] &&
      s["isin"] == data["isin"] &&
      s["Quantity"] == data["Quantity"] &&
      s["Side"] == data["Side"]
    );
  });

  if (stock_data == undefined) return false;

  return stock_data["AlgoConfig"] ? stock_data["AlgoConfig"] : false;
}
/* [missing line] */
function GetBrokerFromConfig(stocks, data) {
  if (!Array.isArray(stocks) || stocks.length == 0) return false;
  const stock_data = stocks.find((s) => {
    return (
      s["StockCode"] == data["stockCode"] &&
      s["isin"] == data["isin"] &&
      s["Quantity"] == data["Quantity"] &&
      s["Side"] == data["Side"]
    );
  });

  if (stock_data == undefined) return "";

  return stock_data["Broker"] ? stock_data["Broker"] : "";
}
/* [missing line] */
function GetBroker(brokers) {
  if (!brokers || !Array.isArray(brokers) || brokers.length == 0) return false;

  const broker = brokers[0];
  return broker;
}
/* [missing line] */
function FilterOrders(data, user_order_id) {
  if (!data || !Array.isArray(data) || data.length == 0) return [];

  return data.filter((d) => {
    return d["config"]["order_id"] === user_order_id;
  });
}
/* [missing line] */
async function SendOrderEmail(account_data, user_order_id, orders) {
  await SendEmail(
    brand.INTERNAL_BCC,
    `${brand.BRAND_NAME}: Customer Trades`,
    "",
    CustomerOrderEmail(
      TitleCase(account_data.name),
      user_order_id,
      orders
    ),
    [],
    []
  );
  return true;
}

module.exports = RouteOrder;
