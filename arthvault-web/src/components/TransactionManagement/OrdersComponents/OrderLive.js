import React, { Component } from "react";
import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";

class OrderLiveData extends Component {

    constructor(props) { super(props); this.state = {}; }
    

    componentDidMount(){}

    componentWillUnmount(){}

    /*<--- Live Data Feed Methods --->*/
    async makeSocketConnection()
    { return notRecovered("OrderLiveData.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("OrderLiveData.checkConnection"); }

    feedLiveData(ws)
    { return notRecovered("OrderLiveData.feedLiveData"); }

    
    render() { return <NotRecovered name="OrderLiveData" />; }
}

export default OrderLiveData;
