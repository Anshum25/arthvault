function findOrderIdByRegId(provOrders, regId) {
  if (!Array.isArray(provOrders)) return null;

  const match = provOrders.find(order => order.sip_registration_no === regId);
  return match ? match.order_id : null;
}

module.exports = { findOrderIdByRegId}
