import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
class ComparePopup extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    handleSearchChange(e)
    { return notRecovered("ComparePopup.handleSearchChange"); }

    getSuggestions()
    { return notRecovered("ComparePopup.getSuggestions"); }

    handleSelection()
    { return notRecovered("ComparePopup.handleSelection"); }

    render() { return <NotRecovered name="ComparePopup" />; }
}

export default ComparePopup;
