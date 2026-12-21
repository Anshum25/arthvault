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
/* [missing line] */
/* [missing line] */
/* [missing line] */
class UpperStockChart extends React.PureComponent {


    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    componentDidUpdate(prevProps)
    {}

    setUpChart()
    { return notRecovered("UpperStockChart.setUpChart"); }

    updateChart()
    { return notRecovered("UpperStockChart.updateChart"); }

    getYExtents(open, high, low, closePrice) { return notRecovered("UpperStockChart.getYExtents"); }

    render() { return <NotRecovered name="UpperStockChart" />; }
}
