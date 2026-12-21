const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetScheme = async () => {
    try {
        const selectQuery = `
           SELECT * FROM scheme_portfolios
        `;
        const Data = await ExecuteQuery(selectQuery);

        return Data;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetScheme };
