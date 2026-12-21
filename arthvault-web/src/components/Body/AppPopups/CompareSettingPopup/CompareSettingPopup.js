import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
class CompareSettingPopup extends React.PureComponent {


    constructor(props)
    { super(props); this.state = {}; }

    getChartType(type)
    { return notRecovered("CompareSettingPopup.getChartType"); }

    getTypeIndex(type)
    { return notRecovered("CompareSettingPopup.getTypeIndex"); }

    applyConfig()
    { return notRecovered("CompareSettingPopup.applyConfig"); }

    saveConfig(StockCompareSettings)
    { return notRecovered("CompareSettingPopup.saveConfig"); }

    setColor(color)
    { return notRecovered("CompareSettingPopup.setColor"); }

    setChartWidth(width)
    { return notRecovered("CompareSettingPopup.setChartWidth"); }

    setChartType(type)
    { return notRecovered("CompareSettingPopup.setChartType"); }

    setPriceLabel(label)
    { return notRecovered("CompareSettingPopup.setPriceLabel"); }

    setChartHide(hide)
    { return notRecovered("CompareSettingPopup.setChartHide"); }

    setStockLabel(label)
    { return notRecovered("CompareSettingPopup.setStockLabel"); }

    render() { return <NotRecovered name="CompareSettingPopup" />; }
}

export default CompareSettingPopup;
