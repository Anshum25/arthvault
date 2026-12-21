import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class Smallcase extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    newsmallcase() { return notRecovered("Smallcase.newsmallcase"); }

    editPortfolio(smallcase_id, name) { return notRecovered("Smallcase.editPortfolio"); }

    editStrategy(smallcase_id, name) { return notRecovered("Smallcase.editStrategy"); }

    render() { return <NotRecovered name="Smallcase" />; }
}

export default Smallcase;
