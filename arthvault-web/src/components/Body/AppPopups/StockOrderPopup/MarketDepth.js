import NotRecovered from "../../../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function MarketDepth({ symbol, onClose = false }) { return <NotRecovered name="MarketDepth" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
function GenerateTableData(price_array, quantity_array, customers_array) {
    function isset(val) {
      if (val || val == 0) return val;
      return "-";
    }

    const data = [];
    if (Array.isArray(price_array) && price_array.length != 0) {
      price_array.forEach((p, index) => {
        data.push({
          price: isset(price_array[index]),
          quantity: isset(quantity_array[index]),
          customers: isset(customers_array[index]),
        });
      });
    }

    return data;
  }
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner handler of MarketDepth
   (uses the component's `ref` and `onClose` prop, so it cannot run outside the lost component body).
// [lines missing]
function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target) && onClose) {
        onClose();
      }
    }
*/

export default MarketDepth;
