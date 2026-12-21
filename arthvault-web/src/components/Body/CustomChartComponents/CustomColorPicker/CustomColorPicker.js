import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomColorPicker extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount() {}
    
    componentWillUnmount() {}

    setComponentRef(node)
    { return notRecovered("CustomColorPicker.setComponentRef"); }

    handleClickOutside(event) { return notRecovered("CustomColorPicker.handleClickOutside"); }

    selectColor(color)
    { return notRecovered("CustomColorPicker.selectColor"); }

    togglePicker()
    { return notRecovered("CustomColorPicker.togglePicker"); }
    
    closePicker()
    { return notRecovered("CustomColorPicker.closePicker"); }

    render() { return <NotRecovered name="CustomColorPicker" />; }
}

export default CustomColorPicker;
