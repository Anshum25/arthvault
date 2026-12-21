const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { GetIsinWithNav } = require('./GetIsinWithNav');

const GetMfOrderbook = async (account_code) => {
    const cachedResults = {};
    try {
        const Query = `
            SELECT *
            FROM mf_orderbook 
            WHERE account_code = ? 
            ORDER BY input_date DESC
        `;
        const orderbookResults = await ExecuteQuery(Query, [account_code]);

        const schemeInfoResults = [];

        for (const order of orderbookResults) {
            const { isin, scheme_code, unique_code } = order;
            const cacheKey = `${isin}_${scheme_code}_${unique_code}`;

            let result;
            if (cachedResults[cacheKey]) {
                result = cachedResults[cacheKey];
            } else {
                result = await GetIsinWithNav(isin, scheme_code, unique_code);
                cachedResults[cacheKey] = result;
            }

            const { Scheme_Type, Scheme_Name, nav, change, Minimum_Purchase_Amount } = result;
            schemeInfoResults.push({ ...order, Scheme_Type, Scheme_Name, nav, change, Minimum_Purchase_Amount });
        }

        return schemeInfoResults;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetMfOrderbook };

