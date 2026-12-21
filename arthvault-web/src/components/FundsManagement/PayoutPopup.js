import React, { Component } from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";

class PayoutPopup extends Component {
    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    submit() { return notRecovered("PayoutPopup.submit"); }
    
    render() { return <NotRecovered name="PayoutPopup" />; }
}

export default PayoutPopup;
