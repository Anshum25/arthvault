import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
class IndicatorSettingPopup extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    componentDidMount()
    {}

    getTypeIndex(type)
    { return notRecovered("IndicatorSettingPopup.getTypeIndex"); }

    setIndicatorConfig(indicator)
    { return notRecovered("IndicatorSettingPopup.setIndicatorConfig"); }

    createContainer()
    { return notRecovered("IndicatorSettingPopup.createContainer"); }

    saveIndicator(indicator,indicatorOptions)
    { return notRecovered("IndicatorSettingPopup.saveIndicator"); }

    render() { return <NotRecovered name="IndicatorSettingPopup" />; }
}

export default IndicatorSettingPopup;
