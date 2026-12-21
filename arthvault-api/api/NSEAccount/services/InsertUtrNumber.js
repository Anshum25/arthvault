const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { notRecovered } = require("../../../exports/NotRecovered");

const InsertUtrNumber = async (internal_order_id, utr_number) => {

  const query = `
    UPDATE mf_orderbook 
    SET utr_number = ? 
    WHERE internal_order_id = ?;
  `;
  await ExecuteQuery(query, [utr_number, internal_order_id]);
}

const InsertCancelOrder = async (internal_order_id) => {
  const query = `
    UPDATE mf_orderbook 
    SET status = 'Cancelled' 
    WHERE internal_order_id = ?;
  `;
  
  const result = await ExecuteQuery(query, [internal_order_id]);
  return result; // will contain info like affectedRows
};
const UpdatePaymentLinkmOrder = async (internal_order_id, payment_link) => {
  const query = `
    UPDATE mf_orderbook 
    SET payment_link = ? 
    WHERE internal_order_id = ?;
  `;
  
  const result = await ExecuteQuery(query, [payment_link, internal_order_id]);
  return result; // contains info like affectedRows
};

// Lost entirely in recovery (imported by NSEAccount controller for SIP cancellation).
const InsertCancelSip = async (internal_order_id, cease_sip_order_ref_number) => {
  notRecovered("InsertCancelSip");
};


module.exports = {
  InsertUtrNumber,
  InsertCancelOrder,
  UpdatePaymentLinkmOrder,
  InsertCancelSip,
}