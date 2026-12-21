import { notRecovered } from "../../../NotRecovered/NotRecovered";
import useStockInfo from "../../../../hooks/useStockInfo";

// titleCase: other files import it from exports/UtilFunctions, but that module lost both the
// function and its exports, so it is not defined anywhere in the web app. Gap-mode stub until rebuilt.
function titleCase(str) {
  return notRecovered("titleCase");
}

function CompanyBox({ data }) {
  const { stock_code, stock_weight, industry } = data;
  const { loading, stock_info } = useStockInfo(stock_code);

  if (loading) {
    return (
      <tr>
        <td>{stock_code}</td>
        <td></td>
        <td></td>
        <td>{stock_weight}</td>
        <td></td>
      </tr>
    );
  }

  if (stock_info) {

    const {symbol,name,exchange} = stock_info;
    let exchange_name = exchange.exchange;

    return (
      <tr>
        <td>{symbol}</td>
        <td>{name ? name : symbol}</td>
        <td>{exchange_name}</td>
        <td>{stock_weight}</td>
        <td>{industry ? titleCase(industry) : "ETF"}</td>
      </tr>
    );
  }

  return (
    <tr>
      <td>{stock_code}</td>
      <td>-</td>
      <td>-</td>
      <td>{stock_weight}</td>
      <td>{industry ? titleCase(industry) : "ETF"}</td>
    </tr>
  );
}

export default CompanyBox;
