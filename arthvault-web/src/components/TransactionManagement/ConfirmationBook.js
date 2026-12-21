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

class ConfirmationBook extends React.PureComponent {
  constructor(props) { super(props); this.state = {}; }

  componentDidMount() {}

  FetchUserOrders() { return notRecovered("ConfirmationBook.FetchUserOrders"); }

  ExecuteSingleOrder(order_id) { return notRecovered("ConfirmationBook.ExecuteSingleOrder"); }

  render() { return <NotRecovered name="ConfirmationBook" />; }
}

export default ConfirmationBook;
