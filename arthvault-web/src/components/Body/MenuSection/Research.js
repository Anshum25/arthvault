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
class Research extends React.PureComponent {
    constructor(props) { super(props); this.state = {}; }

    componentDidMount(){}

    changeField(field, len){ return notRecovered("Research.changeField"); }

    TopSection() { return notRecovered("Research.TopSection"); }
    

    CrNews({ heading, news, img, date, category, downloadLink, related }) { return notRecovered("Research.CrNews"); }

    incrementDownload(date){ return notRecovered("Research.incrementDownload"); }

    NewsTable(){ return notRecovered("Research.NewsTable"); }

    TrendingTable(){ return notRecovered("Research.TrendingTable"); }

    filterStocks(e){ return notRecovered("Research.filterStocks"); }

    reachedBottom(e, type){ return notRecovered("Research.reachedBottom"); }

    changeCategory(category) { return notRecovered("Research.changeCategory"); }

    render() { return <NotRecovered name="Research" />; }
}

export default Research;
