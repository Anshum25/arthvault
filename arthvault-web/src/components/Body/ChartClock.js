import React from "react";
import NotRecovered from "../NotRecovered/NotRecovered";
class ChartClock extends React.PureComponent
{

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    componentWillUnmount()
    {}

    render()
    { return <NotRecovered name="ChartClock" />; }
}

export default ChartClock;
