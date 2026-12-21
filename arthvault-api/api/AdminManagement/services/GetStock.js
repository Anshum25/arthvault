const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetStock = async () => {
    try {
        const selectQuery = `
         SELECT DISTINCT nse.\`Company Name\`, nse.Industry, ob.stockCode AS Symbol, nse.Series, nse.\`ISIN Code\`
            FROM order_book AS ob
            LEFT JOIN NSE_500_stockList AS nse ON ob.stockCode = nse.Symbol
            WHERE nse.Symbol IS NULL
            UNION
        SELECT * FROM NSE_500_stockList;
        `;
        const existingUserData = await ExecuteQuery(selectQuery);
        return existingUserData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetStock };

