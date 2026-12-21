const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { getISTDateTime } = require('../../../exports/Utils');

async function insertOrderBookSell(trxn_type, body, payment_type, payment_link, responseTransactionDetails = []) {
  const { transferData = [], transaction_details = [] } = body;
  const finalTransactionDetails = responseTransactionDetails.length > 0 ? responseTransactionDetails : transaction_details;

  for (let i = 0; i < transferData.length; i++) {
    const transfer = transferData[i];
    const txn = finalTransactionDetails[i];

    // Get current IST datetime 
    const istNow = getISTDateTime()
    const isin = transfer.ISIN || transfer.isin || null;

    console.log(istNow)

    const sql = `INSERT INTO mf_orderbook 
      (account_code, input_date, isin, scheme_code, folio_no, type, tran_type, amount, units,
       tran_nav, transaction_ref_number, internal_order_id, status, remarks, transaction_date, 
       payment_type, payment_link, utr_number) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ;

    // Determine if user selected all units
    let amount, units;
    if (transfer.all_units === 'Y' || transfer.all_units === true) {
      // All units selected: calculate amount from units * nav
      units = parseFloat(transfer.new_units || transfer.units || 0);
      amount = (units * parseFloat(transfer.current_nav || 1)).toFixed(2);
    } else {
      // Partial redemption: calculate units from amount / nav
      amount = parseFloat(transfer.selectedAmount || txn.order_amount || 0);
      units = (amount / parseFloat(transfer.current_nav || 1)).toFixed(4);
    }

    const values = [
      txn.client_code,          // account_code 
      istNow,                   // input_date (IST)
      isin,                     // isin 
      txn.scheme_code,          // scheme_code 
      txn.folio_no,             // folio_no 
      trxn_type ,               // type 
      "OT",                    // tran_type 
      amount,                   // amount
      units,                    // units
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

module.exports = { insertOrderBookSell };
