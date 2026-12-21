import NotRecovered from "../../NotRecovered/NotRecovered";

function TradeSection({ user_role_type,order }) { return <NotRecovered name="TradeSection" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   TradeSection: the component body (trade/totalSellValue/totalBuyValue/totalTradeValue state and JSX) was lost. Only this inner function survived:
// [lines missing]
function setTradeIndex(index, value, side) {
        const arr = trade;
        arr[index] = side.toUpperCase() === 'SELL' ? -1 * value : value;
        setTrade(arr);

        if (arr.length === 0) return;

        const sum = arr.reduce((a, b) => { return a + b });
        const sell_sum = arr.filter((a) => a < 0).reduce((a, b) => a + b, 0);
        const buy_sum = arr.filter((a) => a >= 0).reduce((a, b) => a + b, 0);
        setTotalSellValue(-1 * sell_sum);
        setTotalBuyValue(buy_sum);
        setTotalTradeValue(sum);
    }
*/

export default TradeSection;
