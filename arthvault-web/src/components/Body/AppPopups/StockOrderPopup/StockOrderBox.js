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
class StockOrderBox extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    componentWillUnmount() {}

    handleClickOutside(event) { return notRecovered("StockOrderBox.handleClickOutside"); }

    setComponentRef(node) { return notRecovered("StockOrderBox.setComponentRef"); }

    getMACustomers(account_token) { return notRecovered("StockOrderBox.getMACustomers"); }


    async getStockDetails(stocksymbol) { return notRecovered("StockOrderBox.getStockDetails"); }

    async fetchTickSize() { return notRecovered("StockOrderBox.fetchTickSize"); }

    loadOrder() { return notRecovered("StockOrderBox.loadOrder"); }

    getQuantity() { return notRecovered("StockOrderBox.getQuantity"); }

    getCashPosition() { return notRecovered("StockOrderBox.getCashPosition"); }

    feedLiveData(ws) { return notRecovered("StockOrderBox.feedLiveData"); }

    async makeSocketConnection() { return notRecovered("StockOrderBox.makeSocketConnection"); }

    checkConnection() { return notRecovered("StockOrderBox.checkConnection"); }

    changeOrderPrice() { return notRecovered("StockOrderBox.changeOrderPrice"); }

    changeVariables() { return notRecovered("StockOrderBox.changeVariables"); }

    changeSide(side) { return notRecovered("StockOrderBox.changeSide"); }

    changeType(type) { return notRecovered("StockOrderBox.changeType"); }

    changeProduct(product) { return notRecovered("StockOrderBox.changeProduct"); }

    changeActivity() { return notRecovered("StockOrderBox.changeActivity"); }

    selectedStock(data) { return notRecovered("StockOrderBox.selectedStock"); }

    openSearchBox() { return notRecovered("StockOrderBox.openSearchBox"); }

    closeSearchBox() { return notRecovered("StockOrderBox.closeSearchBox"); }

    showErrors() { return notRecovered("StockOrderBox.showErrors"); }

    isMultiple(num1, num2) { return notRecovered("StockOrderBox.isMultiple"); }

    isInt(num) { return notRecovered("StockOrderBox.isInt"); }

    getOrderType() { return notRecovered("StockOrderBox.getOrderType"); }

    executeOrder() { return notRecovered("StockOrderBox.executeOrder"); }

    closeOrderStatus() { return notRecovered("StockOrderBox.closeOrderStatus"); }

    onCustomerSelect(customer) { return notRecovered("StockOrderBox.onCustomerSelect"); }

    render() { return <NotRecovered name="StockOrderBox" />; }
}

export default StockOrderBox;
