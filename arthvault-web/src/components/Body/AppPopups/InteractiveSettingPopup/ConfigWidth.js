import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class ConfigWidth extends React.PureComponent {
    

    constructor(props)
    { super(props); this.state = {}; }

    componentDidUpdate(prevProps){}

    toggleSelect()
    { return notRecovered("ConfigWidth.toggleSelect"); }

    selectOption(indx,value)
    { return notRecovered("ConfigWidth.selectOption"); }

    closeSelect()
    { return notRecovered("ConfigWidth.closeSelect"); }

    render() { return <NotRecovered name="ConfigWidth" />; }
}

export default ConfigWidth;
