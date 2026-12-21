import NotRecovered from "../../../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner handlers of PortfolioTableRow.
   Its state, effects and render (table row JSX) were lost.
  // [19 lines missing]
function onChangeOrder(event) {
    const value = event.target.value;

    if (/^-?\d*$/.test(value) || value === "") {
      updateOrderArr(index, value);
    }
  }
  // [1 line missing]
function onBlurOrder(event) {
    const value = event.target.value;
    if (value === "") {
      updateOrderArr(index, 0);
    }
  }
  // [1 line missing]
function onKeyDownOrder(event) {
    let value = event.target.value;

    if (value == "") {
      value = "0";
    }

    value = parseInt(value);

    const keyCode = event.keyCode;

    if (keyCode === 38) {
      event.preventDefault();
      updateOrderArr(index, value + 1);
    } else if (keyCode === 40) {
      event.preventDefault();
      updateOrderArr(index, value - 1);
    }
  }
  // [1 line missing]
function GetNewWeight(weight) {
    if (isNaN(weight)) return "";

    if (weight || weight === 0) {
      if (weight === 0) {
        return `(0.00%)`;
      } else {
        return `(${weight}%)`;
      }
    } else {
      return "";
    }
  }
*/
function PortfolioTableRow({
  user_role_type,
  index,
  data,
  total_portfolio_value,
  orderArr,
  newWeight,
  originalLen,
  deleteStock,
  updateOrderArr,
  setIndividualChange,
  setIndividualPrice,
}) { return <NotRecovered name="PortfolioTableRow" />; }

export default PortfolioTableRow;
