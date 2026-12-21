import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import { Alert } from "../../Body/CustomChartComponents/CustomAlert/CustomAlert";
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
function AlertMessage(title, message) {
  Alert({
    TitleText: title,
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
/* [missing line] */
function OrderSection({
  user_role_type,
  OrderID,
  order,
  SetSelectBox,
  SetBrokerGroup,
  SetBroker,
  ExecuteSingleOrder,
  RemoveBulkOrder,
  RemoveSingleOrder,
}) { return <NotRecovered name="OrderSection" />; }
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
   (inner function of OrderSection(); it uses that component's lost state/props, so it is stubbed)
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
function setTradeIndex(index, value, side) { return notRecovered("OrderSection.setTradeIndex"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderSection(); it uses that component's lost state/props, so it is stubbed; it executes orders (money path))
function SubmitSingleOrder(is_valid, order_id) {
    if (!is_valid) {
      AlertMessage(
        "Warning",
        "Kindly fix all the mismatched holdings to execute this trade"
      );
      setOpen(true);
      return;
    }

    ConfirmBox({
      title: "Execute Trades",
      description: <>Are you sure you want to execute the trades?</>,
      properties: [
        {
          id: "2",
          label: "Execute",
          color: "#192b40",
          bgColor: "#ffffff",
          handleFunction: ExecuteOrder,
          functionArgs: [order_id],
        },
      ],
      cancel: true,
    });
  }
*/
function SubmitSingleOrder(is_valid, order_id) { return notRecovered("OrderSection.SubmitSingleOrder"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderSection(); it uses that component's lost state/props, so it is stubbed)
function ToggleCheckBox(is_valid, order_id, value) {
    if (!is_valid) {
      AlertMessage(
        "Warning",
        "Kindly fix all the mismatched holdings to execute this trade"
      );
      setOpen(true);
      return;
    }

    SetSelectBox(order_id, value);
  }
*/
function ToggleCheckBox(is_valid, order_id, value) { return notRecovered("OrderSection.ToggleCheckBox"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderSection(); it uses that component's lost state/props, so it is stubbed; it executes orders (money path))
function ExecuteOrder(order_id, callback) {
    ExecuteSingleOrder(order_id);
    callback();
  }
*/
function ExecuteOrder(order_id, callback) { return notRecovered("OrderSection.ExecuteOrder"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (inner function of OrderSection(); it uses that component's lost state/props, so it is stubbed; it removes orders (money path))
function RemoveOrder(account_code, order_id, callback) {
    RemoveBulkOrder(account_code, order_id);
    callback();
  }
*/
function RemoveOrder(account_code, order_id, callback) { return notRecovered("OrderSection.RemoveOrder"); }
