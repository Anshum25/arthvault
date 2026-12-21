const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const { encrypt } = require("../../Common/Crypt");

async function GetOrderFiles(req, res) {
  const { account_code } = req;
  const orders = await GetOrders(account_code);

  if (!orders) {
    res.json({
      error: true,
    });
    return;
  }

  let file_orders = {};

  orders.forEach((o) => {
    const file_id = o["file_id"];
    const file_timestamp = o["file_timestamp"];
    const file_url = o["file_url"];

    if (!file_orders[file_id]) {
      file_orders[file_id] = {
        file_id,
        file_timestamp,
        file_url,
        broker_token: null,
        orders: [],
      };
    }

    const order_info = {
      customer_name: o["customer_name"],
      date: o["Date"],
      cpcode: o["CPCode"],
      isin: o["isin"],
      symbol: o["stockCode"],
      name: o["stockName"],
      quantity: o["Quantity"],
      side: o["Side"],
      type: o["orderType"],
      broker: o["brokerCode"],
      trading_code: o["ClientID"],
      limit: o["limitPrice"],
      order_id: o["tradeOrderID"],
      status: o["Status"],
    };

    const broker = o["brokerCode"];

    file_orders[file_id]["orders"] = [
      ...file_orders[file_id]["orders"],
      order_info,
    ];

    file_orders[file_id]["broker_token"] = encrypt(broker);
  });

  const files = Object.values(file_orders);

  res.json({
    error: false,
    files: files,
  });
}
/* [missing line] */
async function GetOrders(account_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT T1.file_id,T1.file_timestamp,T1.file_url,T2.* FROM managed_orders_files AS T1 
    INNER JOIN (
      SELECT T3.name AS customer_name,T4.* FROM swiftfolios_accounts AS T3 INNER JOIN order_book AS T4 ON T3.account_code = T4.accountCode
    ) AS T2
    ON FIND_IN_SET(T2.tradeOrderID,T1.file_orders) WHERE T1.account_code=${sqlEsc(account_code)} OR T1.account_code LIKE 'BRC%' OR T1.account_code LIKE 'MAC%'`;

    conn.query(sql, (err, result) => {
      if (!err) {
        resolve(JSON.parse(JSON.stringify(result)));
      } else {
        resolve(false);
      }
    });
  });
}

module.exports = GetOrderFiles;
