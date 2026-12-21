import { Component } from "react";
import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
class CompareStockTooltip extends Component {
	constructor(props) { super(props); this.state = {}; }

   

	renderSVG(moreProps) { return notRecovered("CompareStockTooltip.renderSVG"); }
    
	render() { return <NotRecovered name="CompareStockTooltip" />; }
}

export default CompareStockTooltip;
