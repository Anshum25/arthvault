import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomSelect extends React.PureComponent {


    constructor(props) { super(props); this.state = {}; }

    componentDidUpdate(prevProps) {}

    toggleSelect() { return notRecovered("CustomSelect.toggleSelect"); }

    selectOption(indx, option) { return notRecovered("CustomSelect.selectOption"); }


    closeSelect() { return notRecovered("CustomSelect.closeSelect"); }

    render() { return <NotRecovered name="CustomSelect" />; }
}

export default CustomSelect;
