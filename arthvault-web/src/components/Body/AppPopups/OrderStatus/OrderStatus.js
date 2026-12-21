import NotRecovered from "../../../NotRecovered/NotRecovered";
import React from "react";
import { Alert } from "../../CustomChartComponents/CustomAlert/CustomAlert";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class OrderStatus extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    displayMessage = (msg) => {
        Alert({
            TitleText: 'Exchange Message',
            Message: msg,
            BandColor: '#e51a4b',
            AutoClose: {
                Active: true,
                Line: true,
                LineColor: '#e51a4b',
                Time: 5
            }
        })
    }

    render() { return <NotRecovered name="OrderStatus" />; }
}

export default OrderStatus;
