import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React from "react";

class PortfolioView extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount(){}

    componentDidUpdate(prevProps) {}

    getPortfolio() { return notRecovered("PortfolioView.getPortfolio"); }

    getCashPosition()
    { return notRecovered("PortfolioView.getCashPosition"); }

    CashPos() { return notRecovered("PortfolioView.CashPos"); }

    PortfolioDetails({image,title,value}) { return notRecovered("PortfolioView.PortfolioDetails"); }

    CreateRow({code, name, price, average, quantity, change, changePer}) { return notRecovered("PortfolioView.CreateRow"); }

    CreatePriceCol({ portfolioName, change, changePer }) { return notRecovered("PortfolioView.CreatePriceCol"); }

    EditName(){ return notRecovered("PortfolioView.EditName"); }

    CreateTable(){ return notRecovered("PortfolioView.CreateTable"); }

    validateInput(e){ return notRecovered("PortfolioView.validateInput"); }

    convertIntoPriceFormat(num,frac=2)
    { return notRecovered("PortfolioView.convertIntoPriceFormat"); }


    render() { return <NotRecovered name="PortfolioView" />; }
}

export default PortfolioView;
