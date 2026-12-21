import NotRecovered from "../../NotRecovered/NotRecovered";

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
function OrderItem({
  user_role_type,
  index,
  show,
  setTradeIndex,
  SetBroker,
  RemoveSingleOrder,
  order,
  brokers,
  account_code,
}) { return <NotRecovered name="OrderItem" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   OrderItem: the component body and JSX were lost. Only this inner function survived (RemoveSingleOrder is the OrderItem prop):
// [lines missing]
function RemoveOrder(account_code, trade_id,callback){
    RemoveSingleOrder(account_code, trade_id);
    callback()
  }
*/

export default OrderItem;
