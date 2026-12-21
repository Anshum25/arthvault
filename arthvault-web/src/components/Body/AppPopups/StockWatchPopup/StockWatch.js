import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";

class StockWatch extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    feedLiveData(ws)
    { return notRecovered("StockWatch.feedLiveData"); }

    async makeSocketConnection()
    { return notRecovered("StockWatch.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("StockWatch.checkConnection"); }

    render() { return <NotRecovered name="StockWatch" />; }
}

export default StockWatch;
