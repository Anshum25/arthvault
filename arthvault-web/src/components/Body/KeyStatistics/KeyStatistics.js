import NotRecovered from "../../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function KeyStatistics({ symbol }) { return <NotRecovered name="KeyStatistics" />; }
/* [missing line] */
function PriceFormat(num, frac = 2) {
    if (num) {
      return num.toLocaleString("en-IN", {
        minimumFractionDigits: frac,
        currency: "INR",
      });
    } else {
      return num;
    }
  }

export default KeyStatistics;
