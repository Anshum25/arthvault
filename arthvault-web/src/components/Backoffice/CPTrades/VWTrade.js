import React from "react";
import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
class VWTrade extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    updateData() { return notRecovered("VWTrade.updateData"); }

    TableHead({ th = [] }) { return notRecovered("VWTrade.TableHead"); }

    TableBody({ td = [], index }) { return notRecovered("VWTrade.TableBody"); }

    getSide() { return notRecovered("VWTrade.getSide"); }

    getOrderType() { return notRecovered("VWTrade.getOrderType"); }

    getIntervals() { return notRecovered("VWTrade.getIntervals"); }

    changeOption(StockCode, i, value) { return notRecovered("VWTrade.changeOption"); }

    changeInput(index, i, value) { return notRecovered("VWTrade.changeInput"); }

    increaseInput(index, i, key) { return notRecovered("VWTrade.increaseInput"); }

    setShareSplit(quantity, avgvolume, interval) { return notRecovered("VWTrade.setShareSplit"); }

    setIntervals(quantity, volume) { return notRecovered("VWTrade.setIntervals"); }

    calculateAVGTradeVolume(volume) { return notRecovered("VWTrade.calculateAVGTradeVolume"); }

    viewShareSplit(interval, shares) { return notRecovered("VWTrade.viewShareSplit"); }

    currencyFormat(price) { return notRecovered("VWTrade.currencyFormat"); }


    render() { return <NotRecovered name="VWTrade" />; }
}

export default VWTrade;
