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
class DripFeedTrade extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    updateData() { return notRecovered("DripFeedTrade.updateData"); }

    TableHead({ th = [] }) { return notRecovered("DripFeedTrade.TableHead"); }

    TableBody({ td = [], index }) { return notRecovered("DripFeedTrade.TableBody"); }

    getSide() { return notRecovered("DripFeedTrade.getSide"); }

    getOrderType() { return notRecovered("DripFeedTrade.getOrderType"); }

    getIntervals() { return notRecovered("DripFeedTrade.getIntervals"); }

    changeOption(StockCode, i, value) { return notRecovered("DripFeedTrade.changeOption"); }

    changeInput(index, i, value) { return notRecovered("DripFeedTrade.changeInput"); }

    increaseInput(index, i, key) { return notRecovered("DripFeedTrade.increaseInput"); }

    setShareSplit(quantity, avgvolume) { return notRecovered("DripFeedTrade.setShareSplit"); }

    setIntervals(quantity, volume) { return notRecovered("DripFeedTrade.setIntervals"); }

    calculateAVGTradeVolume(volume) { return notRecovered("DripFeedTrade.calculateAVGTradeVolume"); }



    currencyFormat(price) { return notRecovered("DripFeedTrade.currencyFormat"); }


    render() { return <NotRecovered name="DripFeedTrade" />; }
}

export default DripFeedTrade;
