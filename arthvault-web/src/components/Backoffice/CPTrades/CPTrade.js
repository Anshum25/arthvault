import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React from "react";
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class CPTrade extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    AccountSelectSection() { return notRecovered("CPTrade.AccountSelectSection"); }

    AccountDetailsSection() { return notRecovered("CPTrade.AccountDetailsSection"); }

    TradeTabsSection() { return notRecovered("CPTrade.TradeTabsSection"); }

    async addTableRow(stock) { return notRecovered("CPTrade.addTableRow"); }

    async fetchStockData(stock) { return notRecovered("CPTrade.fetchStockData"); }

    calculateCash(data) { return notRecovered("CPTrade.calculateCash"); }

    setData(stockData, StockCode, type) { return notRecovered("CPTrade.setData"); }

    deleteStock(index) { return notRecovered("CPTrade.deleteStock"); }

    openShareSplit(timeInterval, sharesArray) { return notRecovered("CPTrade.openShareSplit"); }

    closeShareSplit() { return notRecovered("CPTrade.closeShareSplit"); }

    calculateBounds(data) { return notRecovered("CPTrade.calculateBounds"); }

    calculateMean(array) { return notRecovered("CPTrade.calculateMean"); }

    calculateSD(mean, array) { return notRecovered("CPTrade.calculateSD"); }

    isMarketClosed() { return notRecovered("CPTrade.isMarketClosed"); }
    ExecuteOrder() { return notRecovered("CPTrade.ExecuteOrder"); }

    render() { return <NotRecovered name="CPTrade" />; }
}

export default CPTrade;
