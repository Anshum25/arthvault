import moment from "moment";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
// [47 lines missing]
function FormatTime(time) {
  return moment(time).format("HH:mm:ss");
}

function CustomerTransactions() { return <NotRecovered name="CustomerTransactions" />; }
// [2 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of the lost CustomerTransactions component (account_token came from its lost scope).
async function GetTransactions() {
    const response = await fetch(
      `${REQUEST_BASE_URL}/broking/orderbook?token=${account_token}`
    );
    const data = await response.json();
    return data;
  }
*/
async function GetTransactions() { return notRecovered("CustomerTransactions.GetTransactions"); }
// [75 lines missing]
function CustomerTransaction({ DEVICE_SIZE, data }) { return notRecovered("CustomerTransaction"); }
// [20 lines missing]
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost CustomerTransaction row component (order cancel/modify money path; account_token,
   TradeOrderID, success_config and failure_config came from its lost scope).
function CancelOrder(order_id, callback) {
    if (!order_id) {
      callback();
      return;
    }

    axios
      .post(`${REQUEST_BASE_URL}/order/cancel?token=${account_token}`, {
        order_id: order_id,
      })
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          Alert({
            TitleText: "Order Cancel",
            Message: "The order has been cancelled successfully",
            ...success_config,
          });
          callback();
        } else {
          Alert({
            TitleText: "Warning",
            Message: "Something went wrong while cancelling the order",
            ...failure_config,
          });
          callback();
        }
      })
      .catch((error) => {
        Alert({
          TitleText: "Warning",
          Message: "Something went wrong while cancelling the order",
          ...failure_config,
        });
        callback();
      });
  }
// [lines missing]
function ModifyOrder(config) {
    const account_token = GetCookie("token");
    const { type, limit_price, algo_config } = config;

    if (algo_config["time_window"]) {
      algo_config["time_window"] =
        SWIFTALGO_TIMEWINDOW[algo_config["time_window"]];
    }

    axios
      .post(`${REQUEST_BASE_URL}/order/modify?token=${account_token}`, {
        order_id: TradeOrderID,
        order_type: type,
        limit_price: limit_price,
        algo_config: algo_config,
      })
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          Alert({
            TitleText: "Order Modify",
            Message: "The order has been modified successfully",
            ...success_config,
          });
        } else {
          Alert({
            TitleText: "Warning",
            Message: "Something went wrong while modifying the order",
            ...failure_config,
          });
        }
      })
      .catch((error) => {
        Alert({
          TitleText: "Warning",
          Message: "Something went wrong while modifying the order",
          ...failure_config,
        });
      });
  }
*/
function CancelOrder(order_id, callback) { return notRecovered("CustomerTransaction.CancelOrder"); }
function ModifyOrder(config) { return notRecovered("CustomerTransaction.ModifyOrder"); }
