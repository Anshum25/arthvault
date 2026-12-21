import React from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import BondsBrokerOffers from "./BondsBrokerOffers";
import BondsBrokerOrders from "./BondsBrokerOrders";

function BondsBrokerRoutes() {
  return (
    <>
      <Routes>
        <Route path="orders" element={<BondsBrokerOrders />} />
        <Route path="offers" element={<BondsBrokerOffers />} />

        <Route path="*" element={<Navigate to="/broker/bonds/orders" />} />
      </Routes>
    </>
  );
}

export default BondsBrokerRoutes;

