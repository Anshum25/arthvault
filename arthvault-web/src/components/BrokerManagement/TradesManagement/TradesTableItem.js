import NotRecovered from "../../NotRecovered/NotRecovered";
// [lines missing] (4 lines lost here, most likely imports)

function TradesTableItem({ show, order }) { return <NotRecovered name="TradesTableItem" />; }
// [lines missing] (23 lines of the TradesTableItem body lost here)

// The pure display helpers below were nested inside TradesTableItem(); they are complete
// and self-contained, so they are kept as-is for rebuilding.
function OrderItemName(name, fullname) {
    return (
      <>
        <div className="stock-info" title={fullname.toUpperCase()}>
          <span className="stock-name">{name}</span>
          <span className="stock-fullname">{fullname}</span>
        </div>
      </>
    );
  }

function OrderSide(side) {
    return (
      <div className={side.toUpperCase() === "BUY" ? "positive" : "negative"}>
        {side.toUpperCase()}
      </div>
    );
  }

function OrderStatus(status) {
    return status;
  }

function ReplaceNoise(value) {
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      parseInt(value) === 0
    ) {
      return "-";
    }
    return value;
  }

export default TradesTableItem;
