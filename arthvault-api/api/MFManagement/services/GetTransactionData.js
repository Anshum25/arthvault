const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

async function fetchOrderbookData(accountCode) {
    if (!accountCode)
        throw new Error('Missing account code');
    const query = ` SELECT ob.account_code, 
    DATE_FORMAT(ob.transaction_date, '%d-%m-%Y') AS transaction_date, 
    DATE_FORMAT(ob.input_date, '%d-%m-%Y') AS input_date, 
    ob.isin, ob.scheme_code, ob.folio_no, 
    ob.type, CASE WHEN ob.tran_type = 'OT' THEN 'LumSum' ELSE ob.tran_type END AS tran_type, 
    ob.amount, ob.units, ob.tran_nav, ob.utr_number, ob.payment_link,
    ob.transaction_ref_number, ob.internal_order_id, ob.status, ob.remarks, ob.payment_type,
    mp.SCHEME_NAME AS fund_name FROM mf_orderbook ob LEFT 
    JOIN mf_master_product mp ON ob.isin = mp.ISIN AND ob.scheme_code = mp.SCHEME_CODE WHERE ob.account_code = ? 
    AND ob.status IN ('Completed', 'Pending','Approval Pending') ORDER BY ob.transaction_date DESC `;
    const rows = await ExecuteQuery(query, [accountCode]); // ✅ Corrected 
    return rows; 
}

module.exports = { fetchOrderbookData };
