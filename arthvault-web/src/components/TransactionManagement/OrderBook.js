import React from "react";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";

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

class OrderBook extends React.PureComponent {
  constructor(props) { super(props); this.state = {}; }

  componentDidMount() {}

  FetchUserOrders() { return notRecovered("OrderBook.FetchUserOrders"); }

  UpdateOrders() { return notRecovered("OrderBook.UpdateOrders"); }

  SetSelectBox(order_id, value) { return notRecovered("OrderBook.SetSelectBox"); }

  SetBrokerGroup(order_id, broker) { return notRecovered("OrderBook.SetBrokerGroup"); }

  SetBroker(order_id, isin, broker) { return notRecovered("OrderBook.SetBroker"); }

  GetBrokerInfo(brokers, broker) { return notRecovered("OrderBook.GetBrokerInfo"); }

  SetAllSelect(value) { return notRecovered("OrderBook.SetAllSelect"); }

  ExecuteBulkOrder() { return notRecovered("OrderBook.ExecuteBulkOrder"); }

  ExecuteSingleOrder(order_id) { return notRecovered("OrderBook.ExecuteSingleOrder"); }

  ApplyOrder(filtered_orders) { return notRecovered("OrderBook.ApplyOrder"); }

  RemoveBulkOrder(account_code, order_id) { return notRecovered("OrderBook.RemoveBulkOrder"); }

  RemoveSingleOrder(account_code, trade_id) { return notRecovered("OrderBook.RemoveSingleOrder"); }

  render() { return <NotRecovered name="OrderBook" />; }
}

export default OrderBook;
