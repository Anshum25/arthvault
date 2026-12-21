import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomWidthSelect extends React.PureComponent {
    

    constructor(props)
    { super(props); this.state = {}; }

    componentDidUpdate(){}

    toggleSelect()
    { return notRecovered("CustomWidthSelect.toggleSelect"); }

    selectOption(indx,value)
    { return notRecovered("CustomWidthSelect.selectOption"); }

    closeSelect()
    { return notRecovered("CustomWidthSelect.closeSelect"); }

    render() { return <NotRecovered name="CustomWidthSelect" />; }
}

export default CustomWidthSelect;
