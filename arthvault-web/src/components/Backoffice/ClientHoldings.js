import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class ClientHoldings extends React.PureComponent {

    FormatPercentage(value) { return notRecovered("ClientHoldings.FormatPercentage"); }


    render() { return <NotRecovered name="ClientHoldings" />; }
}

export default ClientHoldings;
