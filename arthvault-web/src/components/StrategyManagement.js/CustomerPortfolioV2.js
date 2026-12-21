import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import ServerRequest from "../../exports/ServerRequest";
// [47 lines missing]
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

function CustomerPortfolioV2() { return <NotRecovered name="CustomerPortfolioV2" />; }
// [12 lines missing]
async function GetPortfolio(account_code) {
    const response = await ServerRequest({
      method: "POST",
      url: `/portfolio?account_code=${account_code}`,
      data: {
        portfolioName: "",
      },
    });
    const data = response;
    return data;
  }
// [156 lines missing]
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
   Inner handlers of the lost CustomerPortfolioV2 component (order money path: stubbed, not guessed).
function GetStockQuantity(isin) {
    const stock = holdings.find((h) => {
      return h["isin"] == isin;
    });
    if (stock) return stock["Quantity"];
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
        return h["isin"] === isin;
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
        isin: isin,
        SegmentId: exchange_code,
        Token: code,
        StockCode: symbol,
        StockName: company,
        CurrentPrice: 0,
        CurrentValue: 0,
        LastClose: 0,
        AverageCost: 0,
        CostValue: 0,
        Quantity: 0,
        editable: true,
      },
    ]);
  }
// [lines missing]
function RemoveStockPortfolio(isin) {
    let updated_holdings = holdings.filter((h) => {
      return h["isin"] !== isin;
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
function GetStockQuantity(isin) { return notRecovered("CustomerPortfolioV2.GetStockQuantity"); }
function SetStockConfig(isin, property, value) { return notRecovered("CustomerPortfolioV2.SetStockConfig"); }
function AddStockToPortfolio(stock) { return notRecovered("CustomerPortfolioV2.AddStockToPortfolio"); }
function RemoveStockPortfolio(isin) { return notRecovered("CustomerPortfolioV2.RemoveStockPortfolio"); }
function PlaceOrder() { return notRecovered("CustomerPortfolioV2.PlaceOrder"); }

function PlacePortfolioOrder() { return notRecovered("PlacePortfolioOrder"); }
// [338 lines missing]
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
// [65 lines missing]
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
// [281 lines missing]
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
