const moment = require("moment");
const { notRecovered } = require("./NotRecovered");

// [lines missing] The first 245 lines of this file were lost in recovery, including
// the `Exchanges` table ({ exchange, code } pairs) that the two lookups below read.
// The exchange codes cannot be guessed, so both lookups are gap-mode stubs.

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
function getExchangeCode(exchange) {
  return Exchanges.find((e) => e.exchange === exchange);
}
*/
function getExchangeCode(exchange) {
  return notRecovered("getExchangeCode");
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
function getExchangeName(code) {
  return Exchanges.find((e) => e.code === code);
}
*/
function getExchangeName(code) {
  return notRecovered("getExchangeName");
}

function getCandleDuration(range, index = false) {
  switch (range) {
    case "D":
      return {
        candle: 1,
        duration: 1,
        mixed: false,
      };
    case "1D":
      return {
        candle: 1,
        duration: 1,
        mixed: false,
      };
    case "5D":
      return {
        candle: 1,
        duration: 5,
        mixed: false,
      };
    case "1M":
      return {
        candle: 1,
        duration: 30,
        mixed: false,
      };
    case "3M":
      return {
        candle: 2,
        duration: 1,
        mixed: index ? true : false,
      };
    case "6M":
      return {
        candle: 1,
        duration: 120,
        mixed: index ? true : false,
      };
    case "YTD":
      return {
        candle: 3,
        duration: 1,
        mixed: index ? true : false,
      };
    case "1Y":
      return {
        candle: 3,
        duration: 1,
        mixed: true,
      };

    case "1Y":
      return {
        candle: 3,
        duration: 1,
        mixed: true,
      };
    case "5Y":
      return {
        candle: 3,
        duration: 1,
        mixed: true,
      };

    case "MAX":
      return {
        candle: 3,
        duration: 1,
        mixed: true,
      };
    default:
      return {
        candle: 3,
        duration: 1,
        mixed: false,
      };
  }
}

function isMarketOpen() {
  const curr = moment().add(330, "minutes");
  const time_to_check = moment().hour(15).minute(29);
  if (curr.isAfter(time_to_check)) {
    return false;
  } else {
    return true;
  }
}

module.exports = {
  getExchangeCode,
  getExchangeName,
  getCandleDuration,
  isMarketOpen,
};
