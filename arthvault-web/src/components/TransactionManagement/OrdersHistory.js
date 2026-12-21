import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   OrdersHistory: the component body (its loading/history state, effects and JSX) was lost.
   Only this inner function survived:
function GetOrderHistory() {
    const account_token = GetCookie("token");

    Axios.get(`${REQUEST_BASE_URL}/order/userhistory?token=${account_token}`)
      .then((response) => {
        const data = response.data;
        if (data.error) {
          setLoading(false);
          setHistory([]);
        } else {
          setLoading(false);
          setHistory(data.history);
        }
      })
      .catch((err) => {
        setLoading(false);
        setHistory([]);
      });
  }
*/
function OrdersHistory() { return <NotRecovered name="OrdersHistory" />; }

function OrderHistoryRow({ DEVICE_SIZE, h }) { return notRecovered("OrderHistoryRow"); }

export default OrdersHistory;
