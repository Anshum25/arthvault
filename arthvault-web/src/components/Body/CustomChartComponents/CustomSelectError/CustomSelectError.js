import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomSelectError extends React.PureComponent {


    constructor(props) { super(props); this.state = {}; }

    componentDidUpdate(prevProps) {}

    toggleSelect() { return notRecovered("CustomSelectError.toggleSelect"); }

    selectOption(indx, value) { return notRecovered("CustomSelectError.selectOption"); }

    closeSelect() { return notRecovered("CustomSelectError.closeSelect"); }

    render() { return <NotRecovered name="CustomSelectError" />; }
}

export default CustomSelectError;
