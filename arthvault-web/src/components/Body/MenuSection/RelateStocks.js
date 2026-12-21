import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React, { Component } from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class RelateStocks extends Component {

    constructor(props) { super(props); this.state = {}; }
    

    componentDidMount(){}


    /*<--- Live Data Feed Methods --->*/
    async makeSocketConnection()
    { return notRecovered("RelateStocks.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("RelateStocks.checkConnection"); }

    feedLiveData(ws)
    { return notRecovered("RelateStocks.feedLiveData"); }

    render() { return <NotRecovered name="RelateStocks" />; }
}

export default RelateStocks;
