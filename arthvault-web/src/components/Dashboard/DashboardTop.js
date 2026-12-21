import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import SnapDataBox from "./SnapDataBox";

// priceFormat is imported from exports/UtilFunctions elsewhere, but its definition was lost and
// UtilFunctions does not export it; gap-mode stub until it is rebuilt there.
function priceFormat(value) { return notRecovered("priceFormat"); }


function DashboardTop({ user_role_type, data, portfolioData }) { return <NotRecovered name="DashboardTop" />; }

function BrokerOverview({ snapshot, setHistoryOpen }) {
  return (
    <>
      <div className="dashboard-data-snapshot">
        <p className="dashboard-box-title">Snapshot</p>
        <>
          <span
            id="broking-history"
            onClick={() => {
              setHistoryOpen(true);
            }}
          >
            View History
          </span>
        </>
        <div className="dashboard-snapshot">
          <div className="data-snapshot-row">
            <SnapDataBox
              title="Assets"
              value={priceFormat(snapshot["assets"])}
              class_name="hero"
            />
            <SnapDataBox
              title="Total Active Clients"
              value={snapshot["clients"]}
            />
            <SnapDataBox
              title="Total Transactions"
              value={snapshot["transactions"]}
            />
          </div>
          <div className="data-snapshot-row">
            <SnapDataBox
              title="Net Cash Flow"
              value={priceFormat(snapshot["netflow"])}
            />
            <SnapDataBox
              title="Turnover"
              value={priceFormat(snapshot["turnover"])}
            />
            <SnapDataBox
              title="Brokerage this month"
              value={priceFormat(snapshot["brokerage"])}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function CustomerOverview({ snapshot, portfolioData }) { return notRecovered("CustomerOverview"); }

export default DashboardTop;
