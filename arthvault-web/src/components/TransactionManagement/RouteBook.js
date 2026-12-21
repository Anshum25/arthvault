import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";

class RouteBook extends React.PureComponent {
  constructor(props) { super(props); this.state = {}; }

  componentDidMount() {}

  FetchUserOrders() { return notRecovered("RouteBook.FetchUserOrders"); }

  UpdateOrders() { return notRecovered("RouteBook.UpdateOrders"); }

  SetOrderType(order_id, isin, type_config) { return notRecovered("RouteBook.SetOrderType"); }

  SetLimitPrice(order_id, isin, price) { return notRecovered("RouteBook.SetLimitPrice"); }

  SetSelectBox(order_id, value) { return notRecovered("RouteBook.SetSelectBox"); }

  SetAllSelect(value) { return notRecovered("RouteBook.SetAllSelect"); }

  ExecuteBulkOrder() { return notRecovered("RouteBook.ExecuteBulkOrder"); }

  ExecuteSingleOrder(order_id) { return notRecovered("RouteBook.ExecuteSingleOrder"); }

  ApplyOrder(filtered_orders) { return notRecovered("RouteBook.ApplyOrder"); }

  RemoveBulkOrder(account_code, order_id) { return notRecovered("RouteBook.RemoveBulkOrder"); }

  RemoveSingleOrder(account_code, trade_id) { return notRecovered("RouteBook.RemoveSingleOrder"); }

  render() { return <NotRecovered name="RouteBook" />; }
}

export default RouteBook;
