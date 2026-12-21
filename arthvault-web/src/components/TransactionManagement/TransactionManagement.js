import NotRecovered from "../NotRecovered/NotRecovered";
import { GetCookie } from "../../exports/CookieManagement";
import { GetRoleType } from "../../exports/RoleTypes";
import TransactionRoutes from "./TransactionRoutes";

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   TransactionMenu: the component body (its menu/menuPopup state and JSX) was lost.
   Only this inner function survived:
function NavLinkCallback(menu_item) {
    setMenu(menu_item);
    setMenuPopup(false);
  }
*/
function TransactionMenu({ user_role_type }) { return <NotRecovered name="TransactionMenu" />; }

function TransactionManagement() {
  const user_role_type = GetRoleType(GetCookie("role"));

  return (
    <>
      <div className="swift-transaction-management swift-content">
        <div className="swift-submenu-wrapper">
          <TransactionMenu user_role_type={user_role_type} />
        </div>

        <div className="strategy-content">
          <TransactionRoutes user_role_type={user_role_type} />
        </div>
      </div>
    </>
  );
}

export default TransactionManagement;
