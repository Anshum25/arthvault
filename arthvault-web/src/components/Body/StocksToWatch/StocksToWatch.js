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
class StocksToWatch extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    componentDidUpdate(prevProps)
    {}

    getStocksToWatch(isin) { return notRecovered("StocksToWatch.getStocksToWatch"); }

    getStockFromISIN(isin)
    { return notRecovered("StocksToWatch.getStockFromISIN"); }

    render() { return <NotRecovered name="StocksToWatch" />; }
}
