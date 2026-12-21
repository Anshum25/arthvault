import BRAND from "../../../config/brand";
import { useState } from "react";
import { useNavigate, useLocation, NavLink, Routes, Route, Navigate } from "react-router-dom";
import { DeleteCookie } from "../../../exports/CookieManagement";
import { COLOR_VARS } from "../../../exports/ColorVars";
import LOGO from "../../../assets/images/logo.png";
import CustomIconButton from "../../Body/CustomChartComponents/CustomIconButton/CustomIconButton";
import { LogOut } from "../../CustomComponents/SwiftIcon/Icons";
import { ConfirmBox } from "../../CustomComponents/ConfirmBox/ConfirmBox";
import GenerateOrders from "./GenerateOrders";
import OrderFiles from "./OrderFiles";
import OrderConfirmation from "./OrderConfirmation";

// TODO(recovery): value lost (dealer menu entries were not recovered)
const MENU_ITEMS = [];
// TODO(recovery): value lost (dealer menu links were not recovered)
const menu_array = [];

function DealerManagement() {
  const [menu, setMenu] = useState(MENU_ITEMS[0]);

  function NavLinkCallback(menu_item) {
    setMenu(menu_item);
  }

  return (
    <div className="dealer-wrapper">
      <DealerHeader />
      <div className="dealer-content">
        <div className="swift-content-wrapper full">
          <DealerMenu NavLinkCallback={NavLinkCallback} />
          <DealerRoutes />
        </div>
      </div>
    </div>
  );
}

function DealerHeader() {
  const navigate = useNavigate();

  function LogoutUser(callback) {
    setTimeout(async () => {
      callback();
      DeleteCookie("back_token");
      navigate("/");
    }, 2000);
  }

  return (
    <div className="dealer-header">
      <div className="dealer-header-brand">
        <img src={LOGO} alt="" />
        <p>{BRAND.NAME} Dealer Console</p>
      </div>
      <div
        onClick={() => {
          ConfirmBox({
            title: "Logout",
            description: (
              <>
                Are you sure you want to logout? You will be redirected to the
                login screen.
              </>
            ),
            properties: [
              {
                id: "2",
                label: "Logout",
                color: "#192b40",
                bgColor: "#ffffff",
                handleFunction: LogoutUser,
                functionArgs: [],
              },
            ],
            cancel: true,
          });
        }}
      >
        <CustomIconButton
          title="Logout"
          icon={<LogOut size={20} color={COLOR_VARS["SWIFT_COLOR4"]} />}
        />
      </div>
    </div>
  );
}

function DealerMenu({ NavLinkCallback }) {
  const location = useLocation();
  const { pathname = "" } = location;

  return (
    <div className="dealer-menu">
      <div className="swift-submenu">
        {menu_array.map((m, index) => {
          return (
            <NavLink
              key={index}
              activeclassname="active"
              to={m.path}
              onClick={() => {
                NavLinkCallback(m.name);
              }}
            >
              <p className={pathname === m.path ? "active" : ""}>{m.name}</p>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

function DealerRoutes() {
  return (
    <div className="dealer-content-wrapper">
      <Routes>
        <Route path="orders" element={<GenerateOrders />} />
        <Route path="files" element={<OrderFiles origin="BACKOFFICE" />} />
        <Route path="confirmation" element={<OrderConfirmation />} />
        <Route path="*" element={<Navigate to="/backoffice/dealer/orders" />} />
      </Routes>
    </div>
  );
}

export default DealerManagement;
