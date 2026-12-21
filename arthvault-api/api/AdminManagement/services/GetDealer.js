const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetDealer = async () => {
    try {
        const selectQuery = `
        SELECT * FROM swiftfolios_dealer_accounts;
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetDealer };

