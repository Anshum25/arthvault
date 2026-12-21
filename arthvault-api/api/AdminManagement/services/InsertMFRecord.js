const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


async function InsertMFRecord(account_code, isin, scheme_code, unique_code, type, amount) {
    try {
        const status = type == "Buy" ? "UTR Pending" : "Pending";
        const ref = Math.floor(Date.now() / 10);
        const insertQuery = `
            INSERT INTO mf_orderbook
        (account_code, input_date, isin, scheme_code, unique_code, type, amount,transaction_ref_number, status)
      VALUES (?,CONVERT_TZ(NOW(), '+00:00', '+05:30'),?,?,?,?,?,?,?)
    `;
        await ExecuteQuery(insertQuery, [account_code, isin, scheme_code, unique_code, type, amount, ref, status]);
        return ref;

    } catch (error) {
        throw error;
    }
}

module.exports = { InsertMFRecord };
