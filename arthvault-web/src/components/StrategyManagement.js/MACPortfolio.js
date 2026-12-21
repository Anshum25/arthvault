import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import ServerRequest from "../../exports/ServerRequest";
// [16 lines missing]
function MACPortfolio() { return <NotRecovered name="MACPortfolio" />; }
// [6 lines missing]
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
// [61 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of the lost MACPortfolio component (portfolio state came from its lost scope).
function SetStockPrice(symbol, value) {
    const stock_index = portfolio.findIndex((p) => {
      return symbol === p["StockCode"];
    });
    let portfolio_copy = JSON.parse(JSON.stringify(portfolio));
    portfolio_copy[stock_index]["CurrentPrice"] = value;
    setPortfolio([...portfolio_copy]);
  }
*/
function SetStockPrice(symbol, value) { return notRecovered("MACPortfolio.SetStockPrice"); }
// [180 lines missing]
function CustomerPortfolioRow({
  DEVICE_SIZE,
  data,
  portfolio_value,
  SetStockPrice,
}) { return notRecovered("CustomerPortfolioRow"); }
