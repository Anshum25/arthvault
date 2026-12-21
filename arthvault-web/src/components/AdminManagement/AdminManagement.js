import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import NotRecovered from "../NotRecovered/NotRecovered";
import AdminAuth from "./AdminAuth";
import AdminLogin from "./AdminLogin";
import AdminHeader from "./AdminHeader";
import Menu from "../Account/Menu";
import CustomerManagement from "./AdminDashboard/CustomerManagement";
import SuperUsers from "./AdminDashboard/SuperUsers";
import BrokerDashbaord from "./AdminDashboard/BrokerDashbaord";
import ImageShow from "./AdminDashboard/ImageShow";
import OrdersDashboard from "./OrdersManagement/OrdersDashboard";
import { GetCookie } from "../../exports/CookieManagement";
import {
  Dashboard,
  ProfileUser,
  SecurityUser,
  OrderBook,
  BriefCase,
} from "../CustomComponents/SwiftIcon/Icons";

import "../../css/Account/Account.css";
import "../../css/AdminManagement/AdminDashboard.css";
import "../../css/AdminManagement/MFOrdersManagement.css";

// Side menu, in the shape Account/Menu expects ({ title, options: [{ title, path, icon }] }).
// Paths are relative to /admin (Menu highlights on pathname.includes(`/admin/${path}`)).
const ADMIN_MENU = [
  {
    title: "ADMIN",
    options: [
      { title: "Dashboard", path: "dashboard", icon: Dashboard },
      { title: "Customers", path: "customers", icon: ProfileUser },
      { title: "Super Users", path: "super-users", icon: SecurityUser },
      { title: "Orders", path: "orders-management", icon: OrderBook },
      { title: "Broker", path: "broker", icon: BriefCase },
    ],
  },
];

// Screens that do not bring their own .swift-content-wrapper get one here.
function ContentWrapper({ children }) {
  return (
    <div className="swift-content-wrapper full swift-account-main">
      <div className="swift-content-data-section">{children}</div>
    </div>
  );
}

// AdminDashboard/AdminDashboard.js was lost and has no export, so it cannot be
// imported; render its placeholder directly.
function AdminHome() {
  return <NotRecovered name="AdminDashboard" />;
}

function AdminShell() {
  const token = GetCookie("admin_token");

  return (
    <div className="swift-wrapper">
      <Menu menu_array={ADMIN_MENU} />
      <div className="swift-body">
        <AdminHeader />
        <Routes>
          <Route
            path="dashboard"
            element={
              <ContentWrapper>
                <AdminHome />
              </ContentWrapper>
            }
          />
          <Route
            path="customers"
            element={
              <ContentWrapper>
                <CustomerManagement />
              </ContentWrapper>
            }
          />
          <Route
            path="super-users"
            element={
              <ContentWrapper>
                <SuperUsers token={token} />
              </ContentWrapper>
            }
          />
          <Route path="orders-management/*" element={<OrdersDashboard />} />
          <Route path="broker/*" element={<BrokerDashbaord />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function AdminManagement() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route
        path="image/:url"
        element={
          <AdminAuth>
            <ImageShow />
          </AdminAuth>
        }
      />
      <Route
        path="*"
        element={
          <AdminAuth>
            <AdminShell />
          </AdminAuth>
        }
      />
    </Routes>
  );
}

export default AdminManagement;
