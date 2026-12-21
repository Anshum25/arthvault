import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomNumberBox extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    setComponentRef(node)
    { return notRecovered("CustomNumberBox.setComponentRef"); }

    componentDidMount() {}
    
    componentWillUnmount() {}

    handleUpDown(up,change=1)
    { return notRecovered("CustomNumberBox.handleUpDown"); }

    handleChange(e)
    { return notRecovered("CustomNumberBox.handleChange"); }

    toggleCalculator()
    { return notRecovered("CustomNumberBox.toggleCalculator"); }

    closeCalculator()
    { return notRecovered("CustomNumberBox.closeCalculator"); }

    handleClickOutside(event) { return notRecovered("CustomNumberBox.handleClickOutside"); }

    render() { return <NotRecovered name="CustomNumberBox" />; }
}

export default CustomNumberBox;
