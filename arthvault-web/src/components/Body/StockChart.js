import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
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
function getMaxUndefined(calculators) {
    console.log(calculators)
	if(calculators.length > 0)
    {
        return calculators.map(each => each.undefinedLength && each.undefinedLength()).reduce((a, b) => Math.max(a, b));
    }
    else
    {
        return 0;
    }
}
/* [missing line] */
class StockChart extends React.PureComponent {


    constructor(props)
    { super(props); this.state = {}; }

    saveCanvas(node) { return notRecovered("StockChart.saveCanvas"); }
    
    componentDidMount() {}

    componentDidUpdate(prevProps)
    {}

    componentWillReceiveProps(nextProps) {}
    
    setUpChart()
    { return notRecovered("StockChart.setUpChart"); }

    updateChart()
    { return notRecovered("StockChart.updateChart"); }

    updateHead()
    { return notRecovered("StockChart.updateHead"); }

    handleDownloadMore(start, end) { return notRecovered("StockChart.handleDownloadMore"); }

    setInteractiveStatus(type)
    { return notRecovered("StockChart.setInteractiveStatus"); }

    getInteractiveType(type)
    { return notRecovered("StockChart.getInteractiveType"); }

    handleSelection(interactives) { return notRecovered("StockChart.handleSelection"); }

    findSelected(config)
    { return notRecovered("StockChart.findSelected"); }

    getSelectedInteractive(config)
    { return notRecovered("StockChart.getSelectedInteractive"); }

    saveSelectedInteractive(config)
    { return notRecovered("StockChart.saveSelectedInteractive"); }

    deleteSelectedInteractive(selectedtype)
    { return notRecovered("StockChart.deleteSelectedInteractive"); }

    onDrawCompleteChart(trends,type)
    { return notRecovered("StockChart.onDrawCompleteChart"); }

    getChartType(chartType,chartdata)
    { return notRecovered("StockChart.getChartType"); }
    
    getYExtents(range, zoom, open, high, low, closePrice, lastPoint)
    { return notRecovered("StockChart.getYExtents"); }

    getCompareYExtents(compare)
    { return notRecovered("StockChart.getCompareYExtents"); }

    getDisplayBuffer(range)
    { return notRecovered("StockChart.getDisplayBuffer"); }

    wrapCanvas()
    { return notRecovered("StockChart.wrapCanvas"); }


    
    render() { return <NotRecovered name="StockChart" />; }
}
