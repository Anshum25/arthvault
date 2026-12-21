import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import React, { Component } from "react";
import * as XLSX from "xlsx";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class Backoffice extends Component {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount(){}
    async Logout()
    { return notRecovered("Backoffice.Logout"); }

    getAccounts()
    { return notRecovered("Backoffice.getAccounts"); }

    checkCashPos(AccountCode){ return notRecovered("Backoffice.checkCashPos"); }

    BackofficeHeader() { return notRecovered("Backoffice.BackofficeHeader"); }

    TopSection() { return notRecovered("Backoffice.TopSection"); }

    AddImportSection(){ return notRecovered("Backoffice.AddImportSection"); }

    THead({ th = [] }) { return notRecovered("Backoffice.THead"); }

    getBid(TickSize){ return notRecovered("Backoffice.getBid"); }

    getAsk(TickSize){ return notRecovered("Backoffice.getAsk"); }

    getSide(){ return notRecovered("Backoffice.getSide"); }

    getOrderType(){ return notRecovered("Backoffice.getOrderType"); }

    TBody({ td = [], index }) { return notRecovered("Backoffice.TBody"); }

    setData(stockData, StockCode, type){ return notRecovered("Backoffice.setData"); }

    changeOption(StockCode, i, value){ return notRecovered("Backoffice.changeOption"); }

    changeInput(index, i, value) { return notRecovered("Backoffice.changeInput"); }

    increaseInput(index, i, key) { return notRecovered("Backoffice.increaseInput"); }

    deleteStock(index){ return notRecovered("Backoffice.deleteStock"); }

    addTableRow(stock){ return notRecovered("Backoffice.addTableRow"); }

    importFile(e){ return notRecovered("Backoffice.importFile"); }
    
    convertCsv = (doc) => {
        var workbook = XLSX.read(doc, { type: 'binary' });
        let sheetName = workbook.SheetNames[0]
        return XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
    }

    async validateCsv(doc){ return notRecovered("Backoffice.validateCsv"); }

    checkStock(stockCode, quantity){ return notRecovered("Backoffice.checkStock"); }

    displayAlert = (msg,time) => {
        Alert({
            TitleText : 'Warning',
            Message : msg,
            AutoClose : {
                Active : true,
                Line : true,
                LineColor : '#470985',
                Time : time? time : 5
            }
        })

        this.setState({
            importloading : false
        })
    }

    calculateCash(data){ return notRecovered("Backoffice.calculateCash"); }

    checkOrderPlaceable(){ return notRecovered("Backoffice.checkOrderPlaceable"); }

    render() { return <NotRecovered name="Backoffice" />; }
}

export default Backoffice;
