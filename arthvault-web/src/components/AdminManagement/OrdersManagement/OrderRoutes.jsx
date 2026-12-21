import React from 'react'
import MFOrdersManagement from './MFOrdersManagement'
import BondsOrdersManagement from './BondsOrdersManagement'
import { Navigate, Route, Routes } from 'react-router-dom'

function OrderRoutes () {
  return (
    <>
      <Routes>
        <Route path="mf" element={<MFOrdersManagement />} />
        <Route path="bonds" element={<BondsOrdersManagement />} />

        <Route path="*" element={<Navigate to="/admin/orders-management/mf" />} />
        </Routes>
    </>
  )
}

export default OrderRoutes

