import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import "../../../css/AdminManagement/MFOrdersManagement.css";
import OrderRoutes from './OrderRoutes';


const menu_array = [
  {
    name: 'Mutual Funds',
    path: '/admin/orders-management/mf',
  },
  {
    name: 'Bonds',
    path: '/admin/orders-management/bonds',
  },
];


function OrdersDashboard() {

  const location = useLocation();

  const { pathname = '' } = location;


  return (
    <div className='swift-content-wrapper swift-account-main'>
      <div className='swift-submenu'>
        {menu_array.map((m, index) => {
          return <NavLink key={index} activeclassname='active' to={m.path}>
            <p className={(pathname === m.path) ? 'active' : ''}>{m.name}</p>
          </NavLink>
        })}
      </div>

      <div className='strategy-content'>
        <OrderRoutes />
      </div>
    </div>
  
  )
}

export default OrdersDashboard;
