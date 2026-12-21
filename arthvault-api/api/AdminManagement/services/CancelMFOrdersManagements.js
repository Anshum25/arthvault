const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const CancelMFOrdersManagement = async (account_code, isin, scheme_code, unique_code, transaction_ref_number) => {
  console.log(account_code, isin, scheme_code, unique_code, transaction_ref_number);
  try {
    const cancelQuery = `
      UPDATE mf_orderbook 
      SET status = 'Cancelled' 
      WHERE 
        account_code = ? 
        AND isin = ? 
        AND scheme_code = ? 
        AND unique_code = ?
        AND transaction_ref_number = ?
    `;

    await ExecuteQuery(cancelQuery, [account_code, isin, scheme_code, unique_code, transaction_ref_number]);
  } catch (error) {
    throw error;
  }
};

module.exports = { CancelMFOrdersManagement };

