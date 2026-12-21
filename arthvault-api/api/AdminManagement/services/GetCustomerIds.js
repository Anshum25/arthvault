const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetCustomerIds = async () => {
    try {
        const selectQuery = `SELECT customer_id FROM swiftfolios_customer_accounts`;
        const existingUserData = await ExecuteQuery(selectQuery);

        const customer_id = existingUserData.map(userData => userData.customer_id);

        return customer_id;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetCustomerIds };

