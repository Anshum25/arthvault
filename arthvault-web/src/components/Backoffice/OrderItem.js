import React from "react";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class OrderItem extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    OrderBody({ td = [] }) { return notRecovered("OrderItem.OrderBody"); }

    OrderItemName({ name, fullname }) { return notRecovered("OrderItem.OrderItemName"); }

    OrderSide({ side }) { return notRecovered("OrderItem.OrderSide"); }

    OrderStatus({ status }) { return notRecovered("OrderItem.OrderStatus"); }

    OrderTime({ time }) { return notRecovered("OrderItem.OrderTime"); }

    ModifyOrder({ order, status }) { return notRecovered("OrderItem.ModifyOrder"); }

    CancelOrder({ text, status }) { return notRecovered("OrderItem.CancelOrder"); }

    ReplaceNoise(value) { return notRecovered("OrderItem.ReplaceNoise"); }

    confirmBox(msg) { return notRecovered("OrderItem.confirmBox"); }

    displayAlert = (msg) => {
        Alert({
            TitleText: 'Warning',
            Message: msg,
            AutoClose: {
                Active: true,
                Line: true,
                LineColor: '#470985',
                Time: 3
            }
        })
    }

    getOrderType(type) { return notRecovered("OrderItem.getOrderType"); }

    render() { return <NotRecovered name="OrderItem" />; }
}

export default OrderItem;
