const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { getISTDateTime } = require('../../../exports/Utils');

async function insertOrderBook(body, payment_type, payment_link) {
  const { transferData = [], transaction_details = [] } = body;

  console.log("In Insert OrderBook",transaction_details,transferData)

  for (let i = 0; i < transferData.length; i++) {
    const transfer = transferData[i];
    const txn = transaction_details[i];

    // Get current IST datetime 
    const istNow = getISTDateTime()
    const isin = transfer.ISIN || transfer.isin || null;

    console.log(istNow)

    const sql = `INSERT INTO mf_orderbook 
      (account_code, input_date, isin, scheme_code, folio_no, type, tran_type, amount, units,
       tran_nav, transaction_ref_number, internal_order_id, status, remarks, transaction_date, 
       payment_type, payment_link, utr_number) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ;

    const values = [
      txn.client_code,          // account_code 
      istNow,                   // input_date (IST)
      isin,                     // isin 
      txn.scheme_code,          // scheme_code 
      txn.folio_no,             // folio_no 
      "Buy" ,               // type 
      "OT",                    // tran_type 
      txn.order_amount,                   // amount
      transfer.new_units,                    // units
      transfer.current_nav,     // tran_nav 
      txn.trxn_order_id,        // transaction_ref_number 
      txn.order_ref_number,     // internal_order_id 
      "Approval Pending",      // status (FIXED)
      txn.remarks,              // remarks 
      istNow,                   // transaction_date 
      payment_type,             // payment_type 
      payment_link || null,     // payment_link 
      null                      // utr_number
    ];

    await ExecuteQuery(sql, values);

  }
}

module.exports = { insertOrderBook };
