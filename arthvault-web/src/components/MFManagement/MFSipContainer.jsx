import NotRecovered from "../NotRecovered/NotRecovered";
import { numberFormat } from "../../exports/UtilFunctions";

// [recovery] 1039 lines lost here: the remaining imports and the main component of this file
// (default export, rendered by Portfolio.jsx as <MFSip />). It moves money, so it stays a gap-mode stub.
function MFSip() { return <NotRecovered name="MFSip" />; }

function BuySellConfig({ current_value, transaction_value }) {
    return (
        <div className="portfolio-config">
            <div className="portfolio-rows">
                <div className="portfolio-info-box">
                    <span>Current Value</span>
                    <p>Rs. {numberFormat(current_value)}</p>
                </div>
                <div className="portfolio-info-box">
                    <span>Transaction Value</span>
                    <p>Rs. {numberFormat(transaction_value)}</p>
                </div>
            </div>
        </div>
    );
}

export default MFSip;
