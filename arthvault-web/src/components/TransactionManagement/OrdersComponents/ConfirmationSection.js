import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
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
function ConfirmationSection({ order, ExecuteSingleOrder }) { return <NotRecovered name="ConfirmationSection" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of ConfirmationSection(); it uses that component's lost state/props, so it is stubbed)
function setTradeIndex(index, value, side) {
    const arr = trade;
    arr[index] = side.toUpperCase() === "SELL" ? -1 * value : value;
    setTrade(arr);

    if (arr.length === 0) return;

    const sum = arr.reduce((a, b) => {
      return a + b;
    });
    const sell_sum = arr.filter((a) => a < 0).reduce((a, b) => a + b, 0);
    const buy_sum = arr.filter((a) => a >= 0).reduce((a, b) => a + b, 0);
    setTotalSellValue(-1 * sell_sum);
    setTotalBuyValue(buy_sum);
    setTotalTradeValue(sum);
  }
*/
function setTradeIndex(index, value, side) { return notRecovered("ConfirmationSection.setTradeIndex"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of ConfirmationSection(); it uses that component's lost state/props, so it is stubbed; it executes orders (money path))
function ApproveTrades(order_id, callback) {
    ExecuteSingleOrder(order_id);
    callback();
  }
*/
function ApproveTrades(order_id, callback) { return notRecovered("ConfirmationSection.ApproveTrades"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of ConfirmationSection(); it uses that component's lost state/props, so it is stubbed; it executes orders (money path))
function ConfirmTrade(order_id) {
    ConfirmBox({
      title: "Approve Trades",
      description: <>Are you sure you want to approve the trades?</>,
      properties: [
        {
          id: "2",
          label: "Approve",
          color: "#192b40",
          bgColor: "#ffffff",
          handleFunction: ApproveTrades,
          functionArgs: [order_id],
        },
      ],
      cancel: true,
    });
  }
*/
function ConfirmTrade(order_id) { return notRecovered("ConfirmationSection.ConfirmTrade"); }
