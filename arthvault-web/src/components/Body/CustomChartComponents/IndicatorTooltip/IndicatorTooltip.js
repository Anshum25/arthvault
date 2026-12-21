import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import { Component } from "react";
class IndicatorTooltip extends Component {

	
	constructor(props) { super(props); this.state = {}; }

   

	renderSVG(moreProps) { return notRecovered("IndicatorTooltip.renderSVG"); }


	render() { return <NotRecovered name="IndicatorTooltip" />; }
}

export default IndicatorTooltip;
