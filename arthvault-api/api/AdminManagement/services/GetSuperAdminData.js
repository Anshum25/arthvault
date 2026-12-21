const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetSuperAdminData = async (account_code) => {
    try {
        const selectQuery = `
        SELECT * FROM swiftfolios_admin_accounts WHERE account_code = ${sqlEsc(account_code)}
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetSuperAdminData };

