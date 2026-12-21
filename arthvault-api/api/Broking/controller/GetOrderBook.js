const sqlEsc = require("../../../exports/SqlEscape");
const {
  ExecuteAPIRoute,
} = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");
const { conn } = require("../../../connection/index");
async function GetOrderBook(account_code) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = await ExecuteAPIRoute(
        account_code,
        {
          method: "GET",
          route: "OrderBook",
          auth: true,
          body: {},
          params: {},
        },
        true
      );

      if (!data || data.Status === "Fail") {
        resolve({ error: true, holdings: [] });
        return;
      }

      const { Response } = data;
      const { Orders = false } = Response;

      if (Orders) {
        const orders_promise = Orders.map((order) => {
          return new Promise(async (resolve, reject) => {
            const order_info = await GetExtraOrderInfo(
              account_code,
              order["ClientOrderNo"]
            );

            if(order_info){

              const TradeOrderID = order_info['order_id'];
              const AlgoOrderConfig = {
                AlgoOrderType: order_info['order_type'],
                AlgoOrderInfo: JSON.parse(order_info['order_info'])
              };

              resolve({
                ...order,
                SwiftSide: order["BS"] == "1" ? "BUY" : "SELL",
                SwiftOrderType: order["OrderType"] == "1" ? "LIMIT" : "MARKET",
                TradeOrderID,
                AlgoOrderConfig
              });
            }

            
          });
        });

        Promise.all(orders_promise)
          .then((data) => {
            resolve({ error: false, orders: data });
          })
          .catch(() => {
            resolve({ error: true, orders: [] });
          });
      } else {
        resolve({ error: true, orders: [] });
      }
    } catch (error) {
      console.log(error);
      resolve({ error: true, orders: [] });
    }
  });
}
/* [missing line] */
async function GetExtraOrderInfo(account_code, api_order_id) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM order_config WHERE api_order_id = ${sqlEsc(api_order_id)}`;

    conn.query(sql, (err, result) => {
      if (err || !Array.isArray(result) || result.length == 0) {
        resolve(false);
      } else {
        const row = result[0];
        resolve(row);
      }
    });
  });
}

module.exports = GetOrderBook;
