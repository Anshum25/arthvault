const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const UpdateMfOrderbook = async (account_code, data) => {
    const {
        isin,
        scheme_code,
        unique_code,
        type,
        amount,
        transaction_ref_number,
        status,
        units,
        tran_nav,
        transaction_date,
        utr_number
    } = data;

    try {
        const updateQuery = `
            UPDATE mf_orderbook
            SET scheme_code = ?,
                unique_code = ?,
                type = ?,
                amount = ?,
                status = ?,
                units = ?,
                tran_nav = ?,
                transaction_date = ?,
                utr_number = ?
            WHERE account_code = ? AND isin = ? AND transaction_ref_number = ?
        `;

        const values = [
            scheme_code || null,
            unique_code || null,
            type || null,
            amount || null,
            status || null,
            units || null,
            tran_nav || null,
            transaction_date || null,
            utr_number || null,
            account_code,
            isin,
            transaction_ref_number
        ];

        await ExecuteQuery(updateQuery, values);
    } catch (error) {
        throw error;
    }
};

module.exports = { UpdateMfOrderbook };

