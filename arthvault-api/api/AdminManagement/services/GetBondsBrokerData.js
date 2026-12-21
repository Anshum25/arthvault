const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetBondsBrokerData = async () => {
    try {
        const selectQuery = `
        SELECT * FROM bonds_broker_config;
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetBondsBrokerData };

