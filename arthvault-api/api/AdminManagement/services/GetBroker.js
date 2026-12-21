const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetBroker = async () => {
    try {
        const selectQuery = `
        SELECT * FROM broker_contact;
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetBroker };

