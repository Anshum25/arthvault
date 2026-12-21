import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
class ConfigColor extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidUpdate(prevProps)
    {}

    componentDidMount() {}
    
    componentWillUnmount() {}

    setComponentRef(node)
    { return notRecovered("ConfigColor.setComponentRef"); }

    getImage(type)
    { return notRecovered("ConfigColor.getImage"); }

    handleClickOutside(event) { return notRecovered("ConfigColor.handleClickOutside"); }

    selectColor(color)
    { return notRecovered("ConfigColor.selectColor"); }

    togglePicker()
    { return notRecovered("ConfigColor.togglePicker"); }
    
    closePicker()
    { return notRecovered("ConfigColor.closePicker"); }

    render() { return <NotRecovered name="ConfigColor" />; }
}

export default ConfigColor;
