import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
class ShareSplitPopup extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    componentWillUnmount() {}

    setComponentRef(node) { return notRecovered("ShareSplitPopup.setComponentRef"); }

    handleClickOutside(event) { return notRecovered("ShareSplitPopup.handleClickOutside"); }

    render() { return <NotRecovered name="ShareSplitPopup" />; }
}

export default ShareSplitPopup;
