const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetIndustry = async () => {
    try {
        const selectQuery = `
           SELECT DISTINCT Industry FROM NSE_500_stockList
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        const industry = existingUserData.map(x => x.Industry).sort();
        industry.unshift("Add New Industry");

        return industry;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetIndustry };
