const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const ChangeStatusKYC = async (account_code) => {
    try {
        const updateQuery = `
            UPDATE customer_kyc SET status = 'Active' WHERE account_code = ?
        `;
        const result = await ExecuteQuery(updateQuery, [account_code]);
        return result;
    } catch (error) {
        throw error;
    }
};

module.exports = { ChangeStatusKYC };

