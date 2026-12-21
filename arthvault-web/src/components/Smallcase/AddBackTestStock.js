import React, { Component } from "react";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class AddBackTestStock extends Component {

    constructor(props) { super(props); this.state = {}; }


    componentDidMount() {}


    TopSection() { return notRecovered("AddBackTestStock.TopSection"); }

    THead() { return notRecovered("AddBackTestStock.THead"); }

    TBody({ style, addPortfolioWeight }) { return notRecovered("AddBackTestStock.TBody"); }

    TFooter() { return notRecovered("AddBackTestStock.TFooter"); }

    Code({ name }) { return notRecovered("AddBackTestStock.Code"); }

    Name({ fullName }) { return notRecovered("AddBackTestStock.Name"); }


    CsvRow({ importFile }) { return notRecovered("AddBackTestStock.CsvRow"); }



    BackTestSection() { return notRecovered("AddBackTestStock.BackTestSection"); }


    deleteStock(index) { return notRecovered("AddBackTestStock.deleteStock"); }


    addTableRow(stock) { return notRecovered("AddBackTestStock.addTableRow"); }


    addPortfolioWeight(e, index) { return notRecovered("AddBackTestStock.addPortfolioWeight"); }


    importFile(e) { return notRecovered("AddBackTestStock.importFile"); }


    async validateCsv(doc) { return notRecovered("AddBackTestStock.validateCsv"); }

    async BackTest() { return notRecovered("AddBackTestStock.BackTest"); }

    async savePortfolio() { return notRecovered("AddBackTestStock.savePortfolio"); }

    confirmBox(msg) { return notRecovered("AddBackTestStock.confirmBox"); }


    displayAlert = (msg) => {
        console.log('hello');
        Alert({
            TitleText: 'Warning',
            Message: msg,
            AutoClose: {
                Active: true,
                Line: true,
                LineColor: '#00a0e3',
                Time: 3
            }
        })
    }

    changeOpacityMsg() { return notRecovered("AddBackTestStock.changeOpacityMsg"); }


    render() { return <NotRecovered name="AddBackTestStock" />; }
}

export default AddBackTestStock;
