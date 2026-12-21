import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function OrderTypePopup({
  order,
  current_price,
  ModifyOrder,
  setTypeOpen,
  closePopup,
}) { return <NotRecovered name="OrderTypePopup" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderTypePopup(); it uses that component's lost state/props, so it is stubbed; it modifies orders (money path))
function ChangeOrderType() {
    const error = GetError();

    if (error) {
      setError(error);
      return;
    }

    setError(false);

    let limit_price = 0;
    if (type === "LIMIT") {
      limit_price = limitPrice;
    } else {
      limit_price = limitPrice;
    }

    ModifyOrder({
      type,
      limit_price: limit_price,
      algo_config: algoConfig,
    });
    setTypeOpen(false);
  }
*/
function ChangeOrderType() { return notRecovered("OrderTypePopup.ChangeOrderType"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderTypePopup(); it uses that component's lost state/props, so it is stubbed)
function GetTickInfo() {
    if (!code || !exchange) return;

    axios
      .get(`${REQUEST_BASE_URL}/GetScripInfo/${exchange}/${code}`)
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          const { tick_size, higher_circuit_limit, lower_circuit_limit } =
            data.stock;
          setTickInfo({
            tick_size: tick_size,
            higher_limit: higher_circuit_limit,
            lower_limit: lower_circuit_limit,
          });
        } else {
          setTickInfo(false);
        }
      })
      .catch((e) => {
        setTickInfo(false);
      });
  }
*/
function GetTickInfo() { return notRecovered("OrderTypePopup.GetTickInfo"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderTypePopup(); it uses that component's lost state/props, so it is stubbed; it validates order prices (money path))
function GetError() {
    const {
      tick_size = false,
      higher_limit = false,
      lower_limit = false,
    } = tickInfo;

    if (isNaN(limitPrice)) {
      return "Please enter valid limit price";
    }

    if (!IsMultiple(limitPrice, tick_size)) {
      return "Limit Price must be multiple of tick size";
    }

    if (limitPrice < lower_limit || limitPrice > higher_limit) {
      return `Price must be within the valid range (${numberFormat(
        lower_limit
      )} - ${numberFormat(higher_limit)})`;
    }

    return false;
  }
*/
function GetError() { return notRecovered("OrderTypePopup.GetError"); }
/* [missing line] */
function IsMultiple(num1, num2) {
    num1 = parseFloat(parseFloat(num1).toFixed(2) * 100).toFixed(2);
    num2 = parseFloat(parseFloat(num2).toFixed(2) * 100).toFixed(2);

    if (num1 % num2 == 0) {
      return true;
    } else {
      return false;
    }
  }
