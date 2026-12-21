const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetDistinctBroker = async () => {
    try {
        const selectQuery = `SELECT DISTINCT broker, trading_method FROM broker_contact WHERE type = 'BROKER'`;
        const uniqueBrokers = await ExecuteQuery(selectQuery);
        const brokers = uniqueBrokers.map(({ broker, trading_method }) => ({ broker, trading_method }));

        return brokers;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetDistinctBroker };

