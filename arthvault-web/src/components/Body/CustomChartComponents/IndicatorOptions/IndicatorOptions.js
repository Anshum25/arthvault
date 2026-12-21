import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import { Component } from "react";
class IndicatorOptions extends Component {
	constructor(props) { super(props); this.state = {}; }

   

	renderSVG(moreProps) { return notRecovered("IndicatorOptions.renderSVG"); }
	render() { return <NotRecovered name="IndicatorOptions" />; }
}

export default IndicatorOptions;
