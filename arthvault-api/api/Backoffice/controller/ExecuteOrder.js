const { sendNotRecovered } = require("../../../exports/NotRecovered");
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function ExecuteOrder(req, res) { return sendNotRecovered(res, "ExecuteOrder"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetBrokerName(orders, isin, symbol) {
  return new Promise((resolve, reject) => {
    const order = orders.find((o) => {
      return o["isin"] === isin && o["StockCode"] === symbol;
    });

    if (!order) {
      resolve(false);
      return;
    }

    resolve(order["Broker"]);
  });
}
/* [missing line] */
function GetBrokerDetails(brokers, broker) {
  return new Promise((resolve, reject) => {
    if (!brokers || !Array.isArray(brokers) || brokers.length == 0) {
      resolve(false);
      return;
    }
    const broker_details = brokers.find((b) => {
      return b["broker"] === broker;
    });
    if (broker_details) {
      resolve(broker_details);
      return;
    }
    resolve(false);
  });
}
