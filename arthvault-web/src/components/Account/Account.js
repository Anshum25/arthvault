import React, { useMemo, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import "../../css/Account/Account.css";

import NotRecovered from "../NotRecovered/NotRecovered";
import Menu from "./Menu";
import BodyWrapper from "./BodyWrapper";
import HideContent from "./HideContent";

import { GetCookie } from "../../exports/CookieManagement";
import { GetRoleType } from "../../exports/RoleTypes";
import ROLES_ACCESS from "../../exports/RolesAccess";

import {
  Dashboard as DashboardIcon,
  BoxSearch,
  BriefCase,
  ArrangeHorizontal,
  Bag2,
  DocumentText,
  Wallet,
  UserSearch,
  SecurityUser,
  ProfileUser,
  BookMark,
  Cards,
  ReceiptEdit,
  OrderBook,
} from "../CustomComponents/SwiftIcon/Icons";

import Dashboard from "../Dashboard/Dashboard";
import PortfolioManagement from "../PortfolioManagement/PortfolioManagement";
import TransactionManagement from "../TransactionManagement/TransactionManagement";
import MFManagement from "../MFManagement/MFManagement";
import ReportManagement from "../ReportManagement/ReportManagement";
import FundsManagement from "../FundsManagement/FundsManagement";
import ClientManagement from "../ClientManagement/ClientManagement";
import FamilyPortfolios from "../FamilyManagement/FamilyPortfolios";
import Smallcase from "../Smallcase/Smallcase";
import RaiseTicket from "../RaiseTicket/RaiseTicket";
import MFWatchlistManagement from "../../MFWatchlistManagement/MFWatchlistManagement";
import PrivateTrading from "../PrivateTrading/PrivateTrading";

// StrategyManagement.js/StrategyManagement.js and RolesManagement/RolesManagement.js
// survive without a default export, so their sections render the gap-mode placeholder.
function StrategySection() {
  return <NotRecovered name="StrategyManagement" />;
}

function RolesSection() {
  return <NotRecovered name="RolesManagement" />;
}

// Every section the logged-in shell knows about.
//   key       - access key (matches exports/RolesAccess.js where one exists)
//   path      - route segment under /account/*
//   link      - where the menu entry points (defaults to path)
//   section   - "ACCOUNT" or "GENERAL" (Menu / MoreManagement group by these titles)
//   allow     - for keys not listed in RolesAccess: which access key implies this one
//   dev_only  - development builds only; access is enforced by the API (owner allowlist)
const SECTIONS = [
  { key: "dashboard", path: "dashboard", title: "Dashboard", icon: DashboardIcon, component: Dashboard, section: "ACCOUNT", is_mobile: true },
  { key: "strategy", path: "strategy", title: "Strategy", icon: BoxSearch, component: StrategySection, section: "ACCOUNT", showMobileMore: true },
  { key: "portfolio", path: "portfolio", link: "portfolio/view", title: "Portfolio", icon: BriefCase, component: PortfolioManagement, section: "ACCOUNT", is_mobile: true },
  { key: "transaction", path: "transaction", title: "Transactions", icon: ArrangeHorizontal, component: TransactionManagement, section: "ACCOUNT", is_mobile: true },
  { key: "mf", allow: "portfolio", path: "mf", link: "mf/portfolio", title: "Mutual Funds", icon: Bag2, component: MFManagement, section: "ACCOUNT", is_mobile: true },
  { key: "reports", path: "reports", title: "Reports", icon: DocumentText, component: ReportManagement, section: "ACCOUNT", showMobileMore: true },
  { key: "funds", path: "funds", title: "Funds", icon: Wallet, component: FundsManagement, section: "ACCOUNT", showMobileMore: true },
  { key: "clients", path: "clients", title: "Clients", icon: UserSearch, component: ClientManagement, section: "ACCOUNT", showMobileMore: true },
  { key: "roles", path: "roles", title: "Roles", icon: SecurityUser, component: RolesSection, section: "ACCOUNT", showMobileMore: true },

  { key: "family", allow: "portfolio", path: "family", title: "Family Portfolios", icon: ProfileUser, component: FamilyPortfolios, section: "GENERAL" },
  { key: "watchlist", allow: "portfolio", path: "watchlist", title: "MF Watchlist", icon: BookMark, component: MFWatchlistManagement, section: "GENERAL" },
  { key: "smallcase", allow: "strategy", staff_only: true, path: "smallcase", title: "Smallcase", icon: Cards, component: Smallcase, section: "GENERAL" },
  { key: "ticket", allow: "dashboard", customer_only: true, path: "ticket", title: "Raise Ticket", icon: ReceiptEdit, component: RaiseTicket, section: "GENERAL" },
  { key: "smartapi", dev_only: true, path: "private-smartapi", title: "Live Market", icon: OrderBook, component: PrivateTrading, section: "GENERAL" },
];

const MENU_SECTION_TITLES = ["ACCOUNT", "GENERAL"];

function GetAllowedSections(role) {
  const role_type = GetRoleType(role);
  const role_access = ROLES_ACCESS[role];
  // Unknown role: keep the shell usable with the dashboard only.
  const access = role_access && Array.isArray(role_access.access) ? role_access.access : ["dashboard"];

  return SECTIONS.filter((s) => {
    // Private single-user SmartAPI page: never part of a production build.
    if (s.dev_only) return process.env.NODE_ENV !== "production";
    if (s.customer_only && role_type !== "CUSTOMER") return false;
    if (s.staff_only && role_type === "CUSTOMER") return false;
    // Wrapper's fallback always redirects to /account/dashboard, so keep it for every role.
    if (s.key === "dashboard") return true;
    return access.includes(s.key) || (s.allow ? access.includes(s.allow) : false);
  });
}

function Account({ account_info }) {
  const role = GetCookie("role");

  // Header may switch the active account; no surviving child reads the code back yet.
  const [accountCode, setAccountCode] = useState(undefined);

  // Flat list consumed by Wrapper (routes `/${path}/*` -> component).
  // Sectioned list consumed by Menu and MoreManagement.
  const { rolesArray, menuRolesArray } = useMemo(() => {
    const allowed = GetAllowedSections(role);

    const routes = allowed.map((s) => ({ path: s.path, component: s.component }));

    const menu = MENU_SECTION_TITLES.map((title) => ({
      title: title,
      options: allowed
        .filter((s) => s.section === title)
        .map((s) => ({
          title: s.title,
          customer_title: s.customer_title,
          path: s.link || s.path,
          icon: s.icon,
          is_mobile: s.is_mobile === true,
          showMobileMore: s.showMobileMore === true,
        })),
    }));

    return { rolesArray: routes, menuRolesArray: menu };
  }, [role]);

  // HideContent is the small-screen notice; Account.css keeps it display:none
  // (its media query is commented out), so it is inert unless that CSS is restored.
  const shell = (
    <>
      <div className="swift-wrapper">
        <Menu menu_array={menuRolesArray} />
        <BodyWrapper
          account_info={account_info}
          account_code={accountCode}
          setAccountCode={setAccountCode}
          rolesArray={rolesArray}
          menuRolesArray={menuRolesArray}
        />
      </div>
      <HideContent />
    </>
  );

  return (
    <Routes>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="*" element={shell} />
    </Routes>
  );
}

export default Account;
