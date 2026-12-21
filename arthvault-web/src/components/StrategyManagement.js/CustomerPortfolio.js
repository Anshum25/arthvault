import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
// [44 lines missing]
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

function CustomerPortfolio() { return <NotRecovered name="CustomerPortfolio" />; }
// [3 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerPortfolio component (its state, hooks and JSX were lost).
async function GetPortfolio() {
    const response = await fetch(
      `${REQUEST_BASE_URL}/broking/portfolio?token=${account_token}`
    );
    const data = await response.json();
    return data;
  }
*/
async function GetPortfolio() { return notRecovered("CustomerPortfolio.GetPortfolio"); }
// [155 lines missing]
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
   Inner handlers of the lost CustomerPortfolio component (order money path: stubbed, not guessed).
function GetStockQuantity(isin) {
    const stock = holdings.find((h) => {
      return h["Isin"] == isin;
    });
    if (stock) return stock["Qty"];
    return false;
  }
// [lines missing]
function SetStockConfig(isin, property, value) {
    let error_message = false;
    const { cash_position } = config;
    let stock_config_object = { ...stockConfig };
    let buy_value, sell_value;

    if (property == "order") {
      const quantity = GetStockQuantity(isin);

      if (!quantity && quantity != 0) return;
      if (-value > quantity) {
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
// [lines missing]
function AddStockToPortfolio(stock) {
    function IsExists(isin) {
      const exists = holdings.find((h) => {
        return h["Isin"] === isin;
      });
      if (exists == undefined) return false;
      return true;
    }

    if (!stock) return;
    const { isin, symbol, company, exchange, code } = stock;
    const { code: exchange_code, multiplier } = exchange;

    if (IsExists(isin)) {
      AlertMessage(`${symbol} is already added`);
      return;
    }

    setHoldings([
      ...holdings,
      {
        Isin: isin,
        SegmentId: exchange_code,
        Token: code,
        Symbol: symbol,
        SecName: company,
        LTP: 0,
        ClosePrice: 0,
        AvgBuyPrice: 0,
        PriceDivisor: multiplier,
        Qty: 0,
        SellQty: 0,
        MarketLot: 1,
        TxnId: null,
        AprQty: 0,
        TotalSaarQty: 0,
        lExchangeScrip: null,
        editable: true,
      },
    ]);
  }
// [lines missing]
function RemoveStockPortfolio(isin) {
    let updated_holdings = holdings.filter((h) => {
      return h["Isin"] !== isin;
    });

    const config_copy = JSON.parse(JSON.stringify(stockConfig));
    delete config_copy[isin];

    setStockConfig({
      ...config_copy,
    });
    setHoldings([...updated_holdings]);
  }
// [lines missing]
function PlaceOrder() {
    const { cash_position } = config;
    const { buy_value, brokerage_value } = stockConfig;

    if (buy_value !== 0 && cash_position - (buy_value + brokerage_value) < 0) {
      AlertMessage(
        "You don't have sufficient cash margin to proceed with the order"
      );
    } else {
      setExecute(true);
    }
  }
*/
function GetStockQuantity(isin) { return notRecovered("CustomerPortfolio.GetStockQuantity"); }
function SetStockConfig(isin, property, value) { return notRecovered("CustomerPortfolio.SetStockConfig"); }
function AddStockToPortfolio(stock) { return notRecovered("CustomerPortfolio.AddStockToPortfolio"); }
function RemoveStockPortfolio(isin) { return notRecovered("CustomerPortfolio.RemoveStockPortfolio"); }
function PlaceOrder() { return notRecovered("CustomerPortfolio.PlaceOrder"); }

function PlacePortfolioOrder() { return notRecovered("PlacePortfolioOrder"); }
// [333 lines missing]
function CustomerPortfolioRow({
  DEVICE_SIZE,
  config,
  data,
  account,
  total_portfolio_value,
  order_portfolio_value,
  SetStockConfig,
  RemoveStockPortfolio,
}) { return notRecovered("CustomerPortfolioRow"); }
// [49 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerPortfolioRow component (Isin and SetStockConfig came from its lost scope).
function onChangeOrder(event) {
    const value = event.target.value;

    if (/^-?\d*$/.test(value) || value === "") {
      SetStockConfig(Isin, "order", value);
    }
  }
// [lines missing]
function onBlurOrder(event) {
    const value = event.target.value;
    if (value === "") {
      SetStockConfig(Isin, "order", 0);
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
      SetStockConfig(Isin, "order", value + 1);
    } else if (keyCode === 40) {
      event.preventDefault();
      SetStockConfig(Isin, "order", value - 1);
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

    SetStockConfig(Isin, "order_config", {
      type,
      algo_order_type,
      limit: limit_price,
      algo_config: algo_config,
    });
  }
*/
function onChangeOrder(event) { return notRecovered("CustomerPortfolioRow.onChangeOrder"); }
function onBlurOrder(event) { return notRecovered("CustomerPortfolioRow.onBlurOrder"); }
function onKeyDownOrder(event) { return notRecovered("CustomerPortfolioRow.onKeyDownOrder"); }
function ModifyOrder(config) { return notRecovered("CustomerPortfolioRow.ModifyOrder"); }
// [265 lines missing]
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
