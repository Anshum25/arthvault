import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React, { Component } from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class InteractiveSettingPopup extends Component {
	constructor(props) { super(props); this.state = {}; }

    componentDidUpdate(prevProps)
    {}

    interactiveConfigList(type)
    { return notRecovered("InteractiveSettingPopup.interactiveConfigList"); }

    createConfig(interactive)
    { return notRecovered("InteractiveSettingPopup.createConfig"); }

    saveAppearance(label,value)
    { return notRecovered("InteractiveSettingPopup.saveAppearance"); }
	
    
	render() { return <NotRecovered name="InteractiveSettingPopup" />; }
}

export default InteractiveSettingPopup;
