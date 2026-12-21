const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const XLSX = require("xlsx");
const UpdateTrade = require("./UpdateTrade");
async function ExecuteTrades(filepath) {
  return new Promise(async (resolve, reject) => {
    const trades_data = await ReadTradesFile(filepath);

    const trades = await FilterData(trades_data);

    if (!trades || !Array.isArray(trades) || trades.length == 0) {
      resolve({
        error: true,
        message: "No trades found with the matching format",
      });
      return;
    }

    const process_result = await ProcessTrades(trades);
    resolve(process_result);
  });
}

async function ProcessTrades(trades) {
  return new Promise((resolve, reject) => {
    const trades_group = GroupTradesByID(trades);
    const promises = Object.keys(trades_group).map(async (trade_id) => {
      const trades_array = trades_group[trade_id];
      const trade = SumTrades(trade_id, trades_array);
      const data = await MatchNUpdate(trade);
      return { trade_id, error: !data };
    });

    Promise.all(promises)
      .then((values) => {
        let response_obj = [];

        values.map((v) => {
          response_obj.push(v);
        });

        resolve({
          error: false,
          data: response_obj,
        });
      })
      .catch((err) => {
        resolve({
          error: true,
        });
      });
  });
}

async function MatchNUpdate(trade) {
  const match = await GetResultMatch(
    trade["client_code"],
    trade["trade_id"],
    trade["total_qty"]
  );
  if (!match) {
    return false;
  } else {
    const data = await UpdateTrade(trade);
    return data;
  }
}

async function GetResultMatch(client_code, trade_id, quantity) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM order_book WHERE ClientID=${sqlEsc(client_code)} AND tradeOrderID=${sqlEsc(trade_id)} AND Quantity=${sqlEsc(quantity)}`;
    conn.query(sql, (err, result) => {
      if (err || result.length == 0) {
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

function SumTrades(trade_id, trades) {
  let trade = {
    trade_id,
  };
  let total_qty = 0;
  let total_price = 0;

  trades.map((t) => {
    const qty = parseInt(t["quantity"]);
    const price = parseFloat(t["price"]);
    total_qty += qty;
    total_price += qty * price;
    trade["trade_id"] = t["trade_id"];
    trade["client_code"] = t["trading_code"];
    trade["symbol"] = t["symbol"];
    trade["exchange"] = t["exchange"];
    trade["series"] = t["series"];
    trade["side"] = t["side"];
  });

  const avg_price = parseFloat(parseFloat(total_price / total_qty).toFixed(2));
  trade["total_qty"] = total_qty;
  trade["total_price"] = parseFloat(parseFloat(total_price).toFixed(2));
  trade["avg_price"] = avg_price;

  return trade;
}

function GroupTradesByID(trades) {
  const trades_group = {};
  trades.map((t) => {
    const trade_id = t["trade_id"];
    const qty = t["quantity"];

    if (trade_id && trade_id !== "" && qty !== "") {
      if (trades_group[trade_id]) {
        trades_group[trade_id] = [...trades_group[trade_id], t];
      } else {
        trades_group[trade_id] = [t];
      }
    }
  });

  return trades_group;
}

function ReadTradesFile(filepath) {
  const file = XLSX.readFile(filepath);

  let data = [];
  const sheets = file.SheetNames;

  if (sheets.length <= 0) return data;

  const temp = XLSX.utils.sheet_to_json(file.Sheets[file.SheetNames[0]], {
    defval: "",
  });

  if (temp.length > 0) {
    const headers = Object.keys(temp[0]);

    const headerObject = {};
    headers.forEach((header) => {
      headerObject[header] = header;
    });

    temp.unshift(headerObject);
  }

  temp.forEach((res) => {
    data.push(res);
  });

  return data;
}

function FilterData(data) { notRecovered("FilterData"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function FormatTrades(trades, format_type) {
  if (!trades || !Array.isArray(trades) || trades.length == 0 || !format_type)
    return [];

  trades = trades.map((t) => {
    const symbol =
      format_type == 1
        ? t["SYMBOL/SCRIPID"]
        : t["EXCHANGE"] == "NSE"
        ? t["NSE SYMBOL"]
        : t["BSE SCRIP CODE"];

    return {
      client_name: format_type == 1 ? t["CLIENT NAME"] : t["CLIENT NAME"],
      trading_code: format_type == 1 ? t["CLIENT"] : t["UCC"],
      exchange: format_type == 1 ? t["EXCHANGE CODE"] : t["EXCHANGE"],
      side:
        format_type == 1
          ? t["B/S"]
          : t["TRANSACTION TYPE"].toUpperCase() == "BUY"
          ? "B"
          : "S",
      symbol: symbol,
      quantity: format_type == 1 ? t["QUANTITY"] : t["QUANTITY"],
      price: format_type == 1 ? t["PRICE"] : t["MARKET RATE"],
      trade_id: format_type == 1 ? t["USER REMARKS"] : t["INTERNAL REF. NO."],
      series: format_type == 1 ? t["SER/EXP/GROUP"] : "EQ",
    };
  });

  return trades;
}

module.exports = ExecuteTrades;
