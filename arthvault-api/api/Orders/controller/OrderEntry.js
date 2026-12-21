const sqlEsc = require("../../../exports/SqlEscape");
const moment = require("moment");
const { conn } = require("../../../connection/index");
const PlaceOrder = require("./PlaceOrder");
const UpdateTrade = require("../../TradesManagement/controller/UpdateTrade");

/* [missing line] */
/* [missing line] */
async function OrderEntry(req, res, next) {
  const internal_code = req.account_code;
  const stocks = req.body.stocks;

  const data = await BulkOrderEntry(internal_code,stocks);

  res.json(data);

}

async function UpdateOrderPending(order_id, date, trading_code, broker_code) {
  return new Promise((resolve, reject) => {
    const d = moment(date).format("YYYY-MM-DD");
    const sql = `UPDATE order_book SET Date=${sqlEsc(d)}, ClientID=${sqlEsc(trading_code)},brokerCode=${sqlEsc(broker_code)},Status='Pending' WHERE userOrderID=${sqlEsc(order_id)}`;

    conn.query(sql, async (err, result) => {
      if (!err) {
        const trade_order_id = await GetTradeOrderID(order_id, trading_code);
        resolve(trade_order_id);
      } else {
        resolve(false);
      }
    });
  });
}

async function GetTradeOrderID(order_id, trading_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM order_book WHERE ClientID=${sqlEsc(trading_code)} AND userOrderID=${sqlEsc(order_id)} LIMIT 1`;
    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        const row = result[0];
        resolve(row["tradeOrderID"]);
      } else {
        resolve(false);
      }
    });
  });
}

async function BulkOrderEntry(internal_code, stocks) {
  return new Promise(async (resolve, reject) => {
    const data = stocks.map(async (stock) => {
      await SingleOrderEntry(internal_code,stock);
    });

    const p = await Promise.all(data);
    resolve(p);
  });
}

async function SingleOrderEntry(internal_code, stock) {
  return new Promise(async (resolve, reject) => {
    const {
      Date,
      AccountCode,
      StockCode,
      Company,
      Code,
      isin,
      Series,
      Exchange,
      Quantity,
      Side,
      OrderType,
      LMPrice,
      Price,
      TradingCode,
      BrokerCode,
    } = stock;

    const stocks = [
      {
        AccountCode: AccountCode,
        StockCode: StockCode,
        Company: Company,
        isin: isin,
        Quantity: Quantity,
        Side: Side,
        OrderType: OrderType,
        LMPrice: LMPrice,
      },
    ];

    const response = await PlaceOrder(
      internal_code,
      AccountCode,
      stocks,
      "Single"
    );

    const { error, user_order_id = false } = response;

    if (error) {
      resolve(false);
    } else {
      const trade_order_id = await UpdateOrderPending(
        user_order_id,
        Date,
        TradingCode,
        BrokerCode
      );
      if (!trade_order_id) {
        resolve(false);
      } else {
        const trade = {
          trade_id: trade_order_id,
          client_code: TradingCode,
          symbol: StockCode,
          code: Code,
          series: Series,
          side: Side,
          exchange: Exchange,
          total_qty: Quantity,
          total_price: parseFloat(Quantity) * parseFloat(Price),
          avg_price: Price,
        };
        const data = await UpdateTrade(trade);
        resolve(data);
      }
    }
  });
}

module.exports = OrderEntry;
