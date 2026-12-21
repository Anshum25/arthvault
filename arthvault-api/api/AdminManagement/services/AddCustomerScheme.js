const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const AddCustomerScheme = async ({ old_code, id, customer, status }) => {
    if(!id || !customer || !status) return;
    try {
        const deleteQuery = `
            DELETE FROM customer_scheme_portfolios WHERE scheme_customer = ?;
        `;
        await ExecuteQuery(deleteQuery, [old_code]);

        const insertQuery = `
            INSERT INTO customer_scheme_portfolios (scheme_id, scheme_customer, scheme_customer_status)
            VALUES (?, ?, ?);
        `;
        const result = await ExecuteQuery(insertQuery, [id, customer, status]);

        return result;
    } catch (error) {
        throw error;
    }
};

module.exports = { AddCustomerScheme };

