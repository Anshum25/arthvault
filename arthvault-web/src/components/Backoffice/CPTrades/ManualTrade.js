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
class ManualTrade extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    TableHead({ th = [] }) { return notRecovered("ManualTrade.TableHead"); }

    TableBody({ td = [], index }) { return notRecovered("ManualTrade.TableBody"); }

    getSide() { return notRecovered("ManualTrade.getSide"); }

    getOrderType() { return notRecovered("ManualTrade.getOrderType"); }

    changeOption(StockCode, i, value) { return notRecovered("ManualTrade.changeOption"); }

    changeInput(index, i, value) { return notRecovered("ManualTrade.changeInput"); }

    increaseInput(index, i, key) { return notRecovered("ManualTrade.increaseInput"); }

    currencyFormat(price) { return notRecovered("ManualTrade.currencyFormat"); }


    render() { return <NotRecovered name="ManualTrade" />; }
}

export default ManualTrade;
