import NotRecovered from "../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function PortfolioTradeValue({ data, stocksBuyValue, stocksSellValue,brokerageValue, cashPosVirtual, placeOrder, executeOrder, execute }) { return <NotRecovered name="PortfolioTradeValue" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner order handler of the lost PortfolioTradeValue body
function PlacePortfolioOrder() {
        if (stocksBuyValue !== 0 && ((cashPosVirtual - stocksBuyValue - brokerageValue) < 0)) {
            Alert({
                TitleText: 'Warning',
                Message: `You don't have sufficient cash margin to proceed with the order!`,
                Band: true,
                BandColor: '#470985',
                BoxColor: '#ffffff',
                TextColor: '#000000',
                AutoClose: {
                    Active: true,
                    Line: true,
                    LineColor: '#470985',
                    Time: 5
                }
            });
        }
        else {
            executeOrder();
        }
    }
*/

export default PortfolioTradeValue;
