import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import { numberFormat } from "../../exports/UtilFunctions";

// [recovery] 699 lines lost here: the remaining imports and the main component of this file
// (default export, rendered by Portfolio.jsx as <MFSell />). It moves money, so it stays a gap-mode stub.
function MFSell() { return <NotRecovered name="MFSell" />; }

function BuySellConfig({ current_value, transaction_value, all_units, postTransaction }) {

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
                <div className="portfolio-info-box">
                    <span>Post Transaction</span>
                    <p>
                        Rs. {numberFormat(postTransaction)}
                    </p>
                </div>
            </div>
        </div>
    );
}
function TransactionResultsTable({ successfulTransactions, failedTransactions }) { return notRecovered("TransactionResultsTable"); }

export default MFSell;
