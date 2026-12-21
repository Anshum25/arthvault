const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const DeleteWatchlist = async (isin, scheme_code, unique_code, account_code) => {
    try {
        const deleteQuery = `
            DELETE FROM frontend_mf_watchlist WHERE account_code = ? AND isin = ? AND scheme_code = ? AND unique_code = ? 
        `;
        const deleteResult = await ExecuteQuery(deleteQuery, [account_code, isin, scheme_code, unique_code]);

    } catch (error) {
        throw error;
    }
};

module.exports = { DeleteWatchlist };

