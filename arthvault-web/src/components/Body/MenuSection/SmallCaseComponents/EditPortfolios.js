import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React, { Component } from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class EditPortfolios extends Component {
    constructor(props) { super(props); this.state = {}; }


    async componentDidMount() {}


    TopSection() { return notRecovered("EditPortfolios.TopSection"); }

    THead() { return notRecovered("EditPortfolios.THead"); }

    TBody({ style, addPortfolioWeight }) { return notRecovered("EditPortfolios.TBody"); }

    TFooter() { return notRecovered("EditPortfolios.TFooter"); }

    Name({ fullName }) { return notRecovered("EditPortfolios.Name"); }

    Code({ name }) { return notRecovered("EditPortfolios.Code"); }


    deleteStock(index) { return notRecovered("EditPortfolios.deleteStock"); }


    addTableRow(stock) { return notRecovered("EditPortfolios.addTableRow"); }


    addPortfolioWeight(e, index) { return notRecovered("EditPortfolios.addPortfolioWeight"); }


    async UpdatePortfolio() { return notRecovered("EditPortfolios.UpdatePortfolio"); }




    render() { return <NotRecovered name="EditPortfolios" />; }
}

export default EditPortfolios;
