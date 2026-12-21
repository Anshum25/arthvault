import NotRecovered from "../../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function ReplaceNoise(value) {
  if (
    !value ||
    value === null ||
    value === undefined ||
    value === "" ||
    parseInt(value) === 0
  ) {
    return "-";
  }
  return value;
}
/* [missing line] */
function ConfirmationItem({
  index,
  show,
  setTradeIndex,
  order,
}) { return <NotRecovered name="ConfirmationItem" />; }
