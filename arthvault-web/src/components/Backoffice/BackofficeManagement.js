import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import BackofficeLogin from "./BackofficeLogin";
import BackofficeClient from "./BackofficeClient/BackofficeClient";
import Backoffice from "./Backoffice";
import DealerManagement from "./Dealer/DealerManagement";
import BackofficeAuth from "./BackofficeAuth";

import '../../css/Backoffice/Backoffice.css';

function BackofficeManagement() {
  return (
    <div className="backoffice-wrapper">
      <Routes>
        {/* /backoffice (and unknown sub-paths) have no screen of their own:
            send them to the backoffice login screen. */}
        <Route index element={<Navigate to="/backoffice/login" replace />} />
        <Route path="/login" element={<BackofficeLogin />}></Route>
        <Route
          path="/user"
          element={
            <BackofficeAuth>
              <BackofficeClient />
            </BackofficeAuth>
          }
        ></Route>
        <Route
          path="/dealer/*"
          element={
            <BackofficeAuth>
              <DealerManagement />
            </BackofficeAuth>
          }
        ></Route>
        <Route
          path="/dashboard"
          element={
            <BackofficeAuth>
              <Backoffice />
            </BackofficeAuth>
          }
        ></Route>
        <Route path="*" element={<Navigate to="/backoffice/login" replace />} />
      </Routes>
    </div>
  );
}

export default BackofficeManagement;

