import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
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
class OrderModifyPopUp extends React.Component {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    componentWillUnmount() {}

    handleClickOutside(event) { return notRecovered("OrderModifyPopUp.handleClickOutside"); }

    setComponentRef(node) { return notRecovered("OrderModifyPopUp.setComponentRef"); }

    getQunatity(portfolio) { return notRecovered("OrderModifyPopUp.getQunatity"); }

    async getStockDetails(stocksymbol) { return notRecovered("OrderModifyPopUp.getStockDetails"); }

    async fetchTickSize() { return notRecovered("OrderModifyPopUp.fetchTickSize"); }

    loadOrder() { return notRecovered("OrderModifyPopUp.loadOrder"); }

    feedLiveData(ws) { return notRecovered("OrderModifyPopUp.feedLiveData"); }

    async makeSocketConnection() { return notRecovered("OrderModifyPopUp.makeSocketConnection"); }

    checkConnection() { return notRecovered("OrderModifyPopUp.checkConnection"); }

    changeType(type) { return notRecovered("OrderModifyPopUp.changeType"); }

    changeActivity() { return notRecovered("OrderModifyPopUp.changeActivity"); }

    changeOrderPrice() { return notRecovered("OrderModifyPopUp.changeOrderPrice"); }

    changeVariables() { return notRecovered("OrderModifyPopUp.changeVariables"); }

    showErrors() { return notRecovered("OrderModifyPopUp.showErrors"); }

    executeOrder() { return notRecovered("OrderModifyPopUp.executeOrder"); }

    getOrderType(type) { return notRecovered("OrderModifyPopUp.getOrderType"); }

    isMultiple(num1, num2) { return notRecovered("OrderModifyPopUp.isMultiple"); }

    isInt(num) { return notRecovered("OrderModifyPopUp.isInt"); }

    convertIntoPriceFormat(num, frac = 2) { return notRecovered("OrderModifyPopUp.convertIntoPriceFormat"); }

    closeOrderStatus(back = false) { return notRecovered("OrderModifyPopUp.closeOrderStatus"); }


    render() { return <NotRecovered name="OrderModifyPopUp" />; }
}

export default OrderModifyPopUp;
