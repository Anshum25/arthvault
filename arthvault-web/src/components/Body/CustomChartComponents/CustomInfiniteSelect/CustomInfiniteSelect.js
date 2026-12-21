import React from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CustomInfiniteSelect extends React.PureComponent {
    

    constructor(props)
    { super(props); this.state = {}; }

    setComponentRef(node)
    { return notRecovered("CustomInfiniteSelect.setComponentRef"); }

    handleClickOutside(event) { return notRecovered("CustomInfiniteSelect.handleClickOutside"); }

    componentDidMount()
    {}

    componentDidUpdate(prevProps){}

    componentWillUnmount() {}

    generateList()
    { return notRecovered("CustomInfiniteSelect.generateList"); }

    handleScroll(e)
    { return notRecovered("CustomInfiniteSelect.handleScroll"); }

    handleFocus()
    { return notRecovered("CustomInfiniteSelect.handleFocus"); }

    handleInputChange(e)
    { return notRecovered("CustomInfiniteSelect.handleInputChange"); }

    selectOption(indx,value)
    { return notRecovered("CustomInfiniteSelect.selectOption"); }

    openSelect()
    { return notRecovered("CustomInfiniteSelect.openSelect"); }

    closeSelect()
    { return notRecovered("CustomInfiniteSelect.closeSelect"); }


    render() { return <NotRecovered name="CustomInfiniteSelect" />; }
}

export default CustomInfiniteSelect;
