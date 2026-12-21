import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
// [30 lines missing]
function AlertMessage(message) {
  Alert({
    TitleText: "Warning",
    Message: message,
    Band: true,
    BandColor: "#E51A4B",
    BoxColor: "#ffffff",
    TextColor: "#000000",
    AutoClose: {
      Active: true,
      Line: true,
      LineColor: "#E51A4B",
      Time: 5,
    },
  });
}

function CustomerPosition() { return <NotRecovered name="CustomerPosition" />; }
// [10 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerPosition component (its state, hooks and JSX were lost).
async function GetPosition() {
    const response = await fetch(
      `${REQUEST_BASE_URL}/broking/position?token=${account_token}`
    );
    const data = await response.json();
    return data;
  }
// [lines missing]
async function GetCashPosition(account_code) {
    const response = await fetch(
      `${REQUEST_BASE_URL}/clientinfo/cashposition?account_code=${account_code}`
    );
    const data = await response.json();
    const { cash = 0 } = data;
    setConfig((config) => {
      return {
        ...config,
        cash_position: cash,
      };
    });
  }
*/
async function GetPosition() { return notRecovered("CustomerPosition.GetPosition"); }
async function GetCashPosition(account_code) { return notRecovered("CustomerPosition.GetCashPosition"); }
// [125 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of the lost CustomerPosition component (order money path: stubbed, not guessed).
function PlaceOrder() {
    const { cash_position, buy_value, brokerage_value } = config;

    if (buy_value !== 0 && cash_position - (buy_value + brokerage_value) < 0) {
      AlertMessage(
        "You don't have sufficient cash margin to proceed with the order"
      );
    } else {
      setExecute(true);
    }
  }
*/
function PlaceOrder() { return notRecovered("CustomerPosition.PlaceOrder"); }

function PlacePortfolioOrder() { return notRecovered("PlacePortfolioOrder"); }
// [93 lines missing]
function CalculateBuySellValue(stock_config) {
    let buy_value = 0,
      sell_value = 0;

    if (!stock_config) return { buy_value, sell_value };

    for (let isin in stock_config) {
      let { order, current_price, order_config } = stock_config[isin];
      const { type, limit } = order_config;

      current_price = type === "MARKET" ? current_price : limit;
      if (!order && order != 0) order = 0;

      if (order < 0) {
        sell_value += Math.abs(order) * current_price;
      } else {
        buy_value += Math.abs(order) * current_price;
      }
    }

    return { buy_value, sell_value };
  }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerPosition component (order money path: stubbed, not guessed).
function GetStockQuantity(isin) {
    const stock = position.find((h) => {
      return h["ISIN"] == isin;
    });
    if (stock) return stock["Qty"];
    return false;
  }
// [lines missing]
function SetStockConfig(isin, property, value) {
    let error_message = false;
    let stock_config_object = { ...stockConfig };

    let buy_value, sell_value;

    if (property == "order") {
      const quantity = GetStockQuantity(isin);

      if (!quantity && quantity != 0) return;

      if (quantity < 0 && value <= quantity) {
        error_message = "Cannot sell more than current holding";
      }

      if (quantity >= 0 && -value > quantity) {
        error_message = "Cannot sell more than current holding";
      }

      let stock_config_object_copy = JSON.parse(JSON.stringify(stockConfig));
      stock_config_object_copy[isin][property] = value;

      ({ buy_value, sell_value } = CalculateBuySellValue(
        stock_config_object_copy
      ));

      if (
        buy_value !== 0 &&
        cash_position - (buy_value + brokerage_value) < 0
      ) {
        error_message =
          "You don't have sufficient cash margin to proceed with the order";
      }
    }

    if (error_message === false) {
      stock_config_object[isin][property] = value;
      setStockConfig({ ...stock_config_object });
    } else {
      AlertMessage(error_message);
    }
  }
*/
function GetStockQuantity(isin) { return notRecovered("CustomerPosition.GetStockQuantity"); }
function SetStockConfig(isin, property, value) { return notRecovered("CustomerPosition.SetStockConfig"); }
// [199 lines missing]
function CustomerPositionRow({
  DEVICE_SIZE,
  account,
  config,
  data,
  SetStockConfig,
}) { return notRecovered("CustomerPositionRow"); }
// [7 lines missing]
function FilterZero(number, replace = "-") {
    if (number == 0) {
      return replace;
    }
    return number;
  }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerPositionRow component (ISIN and SetStockConfig came from its lost scope).
function onChangeOrder(event) {
    const value = event.target.value;

    if (/^-?\d*$/.test(value) || value === "") {
      SetStockConfig(ISIN, "order", value);
    }
  }
// [lines missing]
function onBlurOrder(event) {
    const value = event.target.value;
    if (value === "") {
      SetStockConfig(ISIN, "order", 0);
    }
  }
// [lines missing]
function onKeyDownOrder(event) {
    let value = event.target.value;

    if (value == "") {
      value = "0";
    }

    value = parseInt(value);

    const keyCode = event.keyCode;

    if (keyCode === 38) {
      event.preventDefault();
      SetStockConfig(ISIN, "order", value + 1);
    } else if (keyCode === 40) {
      event.preventDefault();
      SetStockConfig(ISIN, "order", value - 1);
    }
  }
// [lines missing]
function ModifyOrder(config) {
    let { type, limit_price, algo_config } = config;

    let algo_order_type = type;

    if (algo_order_type === "MARKET") {
      limit_price = 0;
      algo_config = false;
    } else if (algo_order_type === "LIMIT") {
      algo_config = false;
    } else {
      type = "LIMIT";
    }

    SetStockConfig(ISIN, "order_config", {
      type,
      algo_order_type,
      limit: limit_price,
      algo_config: algo_config,
    });
  }
*/
function onChangeOrder(event) { return notRecovered("CustomerPositionRow.onChangeOrder"); }
function onBlurOrder(event) { return notRecovered("CustomerPositionRow.onBlurOrder"); }
function onKeyDownOrder(event) { return notRecovered("CustomerPositionRow.onKeyDownOrder"); }
function ModifyOrder(config) { return notRecovered("CustomerPositionRow.ModifyOrder"); }
// [228 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (useMovingAverage hook was lost everywhere; its value feeds order prices, so this is stubbed)
function MovingAverage({
  symbol,
  current_price,
  side,
  time_window,
  data_points,
  setMovingPrice,
}) {
  let movingPrice = useMovingAverage(symbol, side, time_window, data_points);
  movingPrice = movingPrice == 0 ? current_price : movingPrice;
  useEffect(() => {
    setMovingPrice(movingPrice);
  }, [movingPrice]);

  return <>{numberFormat(movingPrice)}</>;
}
*/
function MovingAverage({ symbol, current_price, side, time_window, data_points, setMovingPrice }) { return <NotRecovered name="MovingAverage" />; }
