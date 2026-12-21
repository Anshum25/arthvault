import React from "react";
import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";

class OrderItemSelect extends React.PureComponent {
    

    constructor(props)
    { super(props); this.state = {}; }

    componentDidUpdate(prevProps){}

    toggleSelect()
    { return notRecovered("OrderItemSelect.toggleSelect"); }

    selectOption(indx,value)
    { return notRecovered("OrderItemSelect.selectOption"); }

    closeSelect()
    { return notRecovered("OrderItemSelect.closeSelect"); }

    render() { return <NotRecovered name="OrderItemSelect" />; }
}

export default OrderItemSelect;
