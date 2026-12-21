import { notRecovered } from "../NotRecovered/NotRecovered";
import MACSearch from "../CustomComponents/MACSearch/MACSearch";

function PortfolioHeader({ user_role_type, customers, activeCustomer, setCustomer }) {
  return (
    <div className={`portfolio__options ${user_role_type === "BROKER" ? "full" : ""}`}>
      {user_role_type === "BROKER" && (
        <div className="portfolio__selection">
          <div className="portfolio__customer">
            <MACSearch
              title="Search Client"
              customers={customers}
              onSelect={(val) => {
                setCustomer(val); // Pass selected customer
              }}
              selectedCustomer={activeCustomer}
            />
          </div>
        </div>
      )}
    </div>
  );
}
function PortfolioMenu({ user_role_type, activeCustomer }) { return notRecovered("PortfolioMenu"); }
