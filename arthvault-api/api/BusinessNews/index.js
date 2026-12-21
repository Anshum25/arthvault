const { sendNotRecovered, notRecovered } = require("../../exports/NotRecovered");
const axios = require("axios");
const moment = require("moment");
const GetRICFromISIN = require("../Common/GetRICFromISIN");
const GetStockConfig = require("../Common/GetStockConfig");
const SnapShotCheerio = require("./SnapShotCheerio");
const SendResponse = require("./SendResponse");

const HISTORICAL_BASE_URL = process.env.HISTORICAL_BASE_URL;

// TechnicalAnalysis (price-target indicator helper) was lost entirely in recovery.
class TechnicalAnalysis {
  constructor(pricedata, data, field) { notRecovered("TechnicalAnalysis"); }
}

async function Overview(req, res) { return sendNotRecovered(res, "Overview"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function SnapShot(req, res) {
  var isin = req.params.isin;
  var nseCode = req.params.nse_code;
  const data = await GetRICFromISIN(isin);

  if (!data.error) {
    const snap_data = await SnapShotCheerio(nseCode);
    if (snap_data.error) {
      res.json(SendResponse(106, "something went wrong!"));
    } else {
      res.json(SendResponse(900, snap_data.data));
    }
  } else {
    res.json(SendResponse(104));
  }
}
/* [missing line] */
async function SnapShotCode(req, res) {
  var { code } = req.params;

  const snap_data = await SnapShotCheerio(code);
  res.json(snap_data);
}
/* [missing line] */
async function GetCloseArray(exchange, token) {
  return new Promise((resolve, reject) => {
    const start_time = moment().subtract(20, "year").add(330, "minutes").unix();
    let end_time = moment().subtract(0, "day").add(330, "minutes").unix();

    let close_array;

    axios
      .get(
        `${HISTORICAL_BASE_URL}?exchange=${exchange}&token=${token}&candletype=3&starttime=${start_time}&endtime=${end_time}&data_duration=1`
      )
      .then((response) => {
        const data = response.data;
        if (data.status === "success") {
          let candles = data.data.candles;
          candles.reverse();
          if (candles.length > 0) {
            close_array = candles.map((c) => {
              return c[4];
            });
          }
          resolve({
            error: false,
            close_array: close_array,
          });
        } else {
          resolve({
            error: true,
          });
        }
      })
      .catch((error) => {
        resolve({
          error: true,
        });
      });
  });
}
/* [missing line] */
async function Technicals(req, res) {
  let exchange = req.params.exchange;
  let code = req.params.code;

  const { error = true, stock: stock_data } = await GetStockConfig(code);

  if (error) {
    res.json({
      status: "failure",
    });
    return;
  }
  const close_history = await GetCloseArray(exchange, stock_data.code);

  if (close_history.error) {
    res.json({
      status: "failure",
    });
    return;
  }

  const close_array = close_history.close_array;

  let data = [];
  let pricedata = [];
  close_array.forEach((close) => {
    data.push({
      CLOSE: close,
    });
    pricedata.push(close);
  });

  pricedata = pricedata.reverse();

  let Analysis = new TechnicalAnalysis(pricedata, data.slice(-100), "CLOSE");

  let targets = Analysis.init();

  res.json({
    status: "success",
    targets: targets,
  });
}

module.exports = { Overview, SnapShot, SnapShotCode, Technicals };
