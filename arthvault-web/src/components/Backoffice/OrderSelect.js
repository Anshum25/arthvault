import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class OrderSelect extends React.PureComponent {
    

    constructor(props)
    { super(props); this.state = {}; }

    componentDidUpdate(prevProps){}

    toggleSelect()
    { return notRecovered("OrderSelect.toggleSelect"); }

    selectOption(indx,value)
    { return notRecovered("OrderSelect.selectOption"); }

    closeSelect()
    { return notRecovered("OrderSelect.closeSelect"); }

    render() { return <NotRecovered name="OrderSelect" />; }
}

export default OrderSelect;
