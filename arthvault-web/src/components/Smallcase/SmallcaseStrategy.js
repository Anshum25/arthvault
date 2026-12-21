import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class SmallcaseStrategy extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    ShowDetails(smallcase_id) { return notRecovered("SmallcaseStrategy.ShowDetails"); }

    TopSection() { return notRecovered("SmallcaseStrategy.TopSection"); }

    StrategyCard({ smallcase_id, pan, heading, price, news, data = [] }) { return notRecovered("SmallcaseStrategy.StrategyCard"); }

    StrategyDetail({ name, details, data, index, stocks, smallcase_id }) { return notRecovered("SmallcaseStrategy.StrategyDetail"); }

    render() { return <NotRecovered name="SmallcaseStrategy" />; }
}
