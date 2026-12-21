import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
class PriceBox extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    componentWillUnmount() {}

    toggleCalculator() { return notRecovered("PriceBox.toggleCalculator"); }

    closeCalculator() { return notRecovered("PriceBox.closeCalculator"); }

    handleClickOutside(event) { return notRecovered("PriceBox.handleClickOutside"); }


    handleChange(value) { return notRecovered("PriceBox.handleChange"); }

    setComponentRef(node) { return notRecovered("PriceBox.setComponentRef"); }

    render() { return <NotRecovered name="PriceBox" />; }
}

export default PriceBox;
