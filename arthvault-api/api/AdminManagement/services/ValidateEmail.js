const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const ValidateEmail = async (email) => {
    try {
        const query = `
            SELECT COUNT(*) AS count
            FROM swiftfolios_accounts
            WHERE email = ?
        `;
        const result = await ExecuteQuery(query, [email]);
        return result[0].count > 0;
    } catch (error) {
        throw error;
    }
};

module.exports = { ValidateEmail };

