const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetAccountCode = async () => {
    try {
        const selectQuery = `SELECT account_code FROM swiftfolios_accounts`;
        const existingUserData = await ExecuteQuery(selectQuery);

        const accountCodes = existingUserData.map(userData => userData.account_code);

        return accountCodes;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetAccountCode };

