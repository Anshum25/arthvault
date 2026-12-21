import NotRecovered from "../NotRecovered/NotRecovered";
import { numberFormat } from "../../exports/UtilFunctions";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function SumWeight(weight_arr) {
  let weight = 0;
  if (Array.isArray(weight_arr) && weight_arr.length > 0) {
    weight_arr.forEach((w) => {
      if (!isNaN(w)) {
        weight += parseFloat(w);
      }
    });
    if (weight === 0 || isNaN(weight)) return "";
    return `(${numberFormat(weight)}%)`;
  } else {
    return "";
  }
}
/* [missing line] */
function PortfolioTable({
  user_role_type,
  customer,
  data,
  originalLen,
  sum,
  totalReturnToday,
  totalReturnChange,
  selectField,
  newWeight,
  orderArr,
  addOrderArr,
  updateOrderArr,
  setIndividualChange,
  setIndividualPrice,
  deleteStock,
}) { return <NotRecovered name="PortfolioTable" />; }

export default PortfolioTable;
