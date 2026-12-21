import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class OrderBook extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    FetchUserOrders() { return notRecovered("OrderBook.FetchUserOrders"); }

    render() { return <NotRecovered name="OrderBook" />; }
}

export default OrderBook;
