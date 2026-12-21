const {ExecuteQuery} = require('../../../exports/ExecuteQuery');
 
async function getEarliestTransactionDate(accountCodes, isin, folio_no) {
  if (!Array.isArray(accountCodes) || accountCodes.length === 0) {
    throw new Error('Account codes must be a non-empty array');
  }
 
  const placeholders = accountCodes.map(() => '?').join(', ');
  const params = [...accountCodes];
 
  let query = `
    SELECT MIN(transaction_date) AS earliest_date
    FROM mf_orderbook
    WHERE account_code IN (${placeholders})
      AND status IN ('Completed', 'Pending')
  `;
 
  if (isin) {
    query += ' AND isin = ?';
    params.push(isin);
  }
 
  if (folio_no) {
    query += ' AND folio_no = ?';
    params.push(folio_no);
  }
 
  const result = await ExecuteQuery(query, params);
  const date = result?.[0]?.earliest_date;
  return date ? new Date(date).toISOString().split('T')[0] : null;
}
 
module.exports = getEarliestTransactionDate;
