import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";

class StockWatchHero extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    feedLiveData(ws)
    { return notRecovered("StockWatchHero.feedLiveData"); }

    async makeSocketConnection()
    { return notRecovered("StockWatchHero.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("StockWatchHero.checkConnection"); }

    render() { return <NotRecovered name="StockWatchHero" />; }
}

export default StockWatchHero;
