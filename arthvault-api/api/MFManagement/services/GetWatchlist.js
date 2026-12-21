const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetIsinWithNav } = require("./GetIsinWithNav");

const GetWatchlist = async (account_code) => {
    try {
        const selectQuery = `
            SELECT isin, scheme_code, unique_code 
            FROM frontend_mf_watchlist 
            WHERE account_code = ?
        `;
        const watchlist = await ExecuteQuery(selectQuery, [account_code]);
        if (watchlist.length === 0) {
            return [];
        }
        const data = [];
        for (const { isin, scheme_code, unique_code } of watchlist) {
            const result = await GetIsinWithNav(isin, scheme_code, unique_code);
            data.push(result);
        }
        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetWatchlist };

