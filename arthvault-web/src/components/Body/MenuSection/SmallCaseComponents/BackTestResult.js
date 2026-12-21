import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React, { Component } from "react";
import { Alert } from "../../CustomChartComponents/CustomAlert/CustomAlert";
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
class BackTestResult extends Component {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    GetStockChartsData() { return notRecovered("BackTestResult.GetStockChartsData"); }

    TopSection() { return notRecovered("BackTestResult.TopSection"); }


    ThTd({ ele, type = "td", style = {}, props = {} }) { return notRecovered("BackTestResult.ThTd"); }

    Thead({ child = [], type = "td", style = {} }) { return notRecovered("BackTestResult.Thead"); }

    Tbody({ child = [], style = {} }) { return notRecovered("BackTestResult.Tbody"); }

    CrTable({ text, table, style = { marginTop: 10 } }) { return notRecovered("BackTestResult.CrTable"); }

    SaveButton() { return notRecovered("BackTestResult.SaveButton"); }


    //createing table
    table1() { return notRecovered("BackTestResult.table1"); }


    table2() { return notRecovered("BackTestResult.table2"); }


    table3() { return notRecovered("BackTestResult.table3"); }


    async savePortfolio() { return notRecovered("BackTestResult.savePortfolio"); }


    confirmBox(msg) { return notRecovered("BackTestResult.confirmBox"); }


    displayAlert = (msg) => {
        Alert({
            TitleText: 'Warning',
            Message: msg,
            AutoClose: {
                Active: true,
                Line: true,
                LineColor: '#470985',
                Time: 3
            }
        })
    }

    render() { return <NotRecovered name="BackTestResult" />; }
}

export default BackTestResult;
