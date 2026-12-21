const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetSuperUser = async () => {
    try {
        const selectQuery = `SELECT name,user_role,account_code FROM swiftfolios_accounts where user_role="SU"`;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetSuperUser };

