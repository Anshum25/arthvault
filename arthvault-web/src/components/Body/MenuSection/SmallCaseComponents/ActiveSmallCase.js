import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class ActiveSmallCase extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    THead({ data = [] }) { return notRecovered("ActiveSmallCase.THead"); }

    FetchActiveSmallCase() { return notRecovered("ActiveSmallCase.FetchActiveSmallCase"); }

    render() { return <NotRecovered name="ActiveSmallCase" />; }
}

export default ActiveSmallCase;
