import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class TableRow extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount()
    {}

    getStockConfig()
    { return notRecovered("TableRow.getStockConfig"); }

    async makeSocketConnection()
    { return notRecovered("TableRow.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("TableRow.checkConnection"); }

    feedLiveData(ws)
    { return notRecovered("TableRow.feedLiveData"); }

    Tbody({ td = [], style }) { return notRecovered("TableRow.Tbody"); }

    Name({ name, fullName }) { return notRecovered("TableRow.Name"); }

    onClickOrder(type) { return notRecovered("TableRow.onClickOrder"); }

    // Symbol({ type, onClickOrder }) {
    //     return <div className={type === '+' ? "increase-circle positive" : "increase-circle negative"} type={type} onClick={onClickOrder(type)}>
    //         {type === "+" ?
    //             <img src={PlusIcon} alt="+" />
    //             :
    //             <img src={MinusIcon} alt="-" />
    //         }
    //     </div>
    // }

    render() { return <NotRecovered name="TableRow" />; }
}

export default TableRow;
