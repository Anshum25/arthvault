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
class TWTrade extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    updateData() { return notRecovered("TWTrade.updateData"); }

    TableHead({ th = [] }) { return notRecovered("TWTrade.TableHead"); }

    TableBody({ td = [], index }) { return notRecovered("TWTrade.TableBody"); }

    getSide() { return notRecovered("TWTrade.getSide"); }

    getOrderType() { return notRecovered("TWTrade.getOrderType"); }

    getIntervals() { return notRecovered("TWTrade.getIntervals"); }

    changeOption(StockCode, i, value) { return notRecovered("TWTrade.changeOption"); }

    changeInput(index, i, value) { return notRecovered("TWTrade.changeInput"); }

    increaseInput(index, i, key) { return notRecovered("TWTrade.increaseInput"); }


    setShareSplit(quantity, interval) { return notRecovered("TWTrade.setShareSplit"); }

    viewShareSplit(interval, shares) { return notRecovered("TWTrade.viewShareSplit"); }

    currencyFormat(price) { return notRecovered("TWTrade.currencyFormat"); }


    render() { return <NotRecovered name="TWTrade" />; }
}

export default TWTrade;
