import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class OrderLiquidity extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }


    componentDidMount() {}

    componentWillUnmount() {}

    /*<--- Live Data Feed Methods --->*/
    async makeSocketConnection() { return notRecovered("OrderLiquidity.makeSocketConnection"); }

    checkConnection() { return notRecovered("OrderLiquidity.checkConnection"); }

    feedLiveData(ws) { return notRecovered("OrderLiquidity.feedLiveData"); }

    CalculateLiquidty(data) { return notRecovered("OrderLiquidity.CalculateLiquidty"); }

    render() { return <NotRecovered name="OrderLiquidity" />; }
}

export default OrderLiquidity;
