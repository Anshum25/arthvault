import React from 'react';
import { Routes, Route, Navigate } from "react-router-dom";
import KYCManagement from '../KYCManagement/KYCManagement';
import CustomerTrades from './CustomerTrades';
import '../../css/CustomerManagement/CustomerManagement.css';

// Customer self-service pages are reached only through links sent to the
// customer (/customer/trades?id=..., /customer/kyc?token=...). The bare
// /customer path and unknown sub-paths have no screen of their own, so they go
// to /404 like the other link-only sections (see BrokerManagement).
function CustomerManagement() {
  return (
    <Routes>
      <Route index element={<Navigate to="/404" replace />} />
      <Route path='trades' element={<CustomerTrades />} />
      <Route path='kyc' element={<KYCManagement />} />
      <Route path='*' element={<Navigate to="/404" replace />} />
    </Routes>
  )
}

export default CustomerManagement;
