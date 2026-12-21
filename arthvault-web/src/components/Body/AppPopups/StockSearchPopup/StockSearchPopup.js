import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";

class StockSearchPopup extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }


    handleSearchChange(e)
    { return notRecovered("StockSearchPopup.handleSearchChange"); }

    getSuggestions()
    { return notRecovered("StockSearchPopup.getSuggestions"); }

    handleSelection()
    { return notRecovered("StockSearchPopup.handleSelection"); }

    render() { return <NotRecovered name="StockSearchPopup" />; }
}

export default StockSearchPopup;
