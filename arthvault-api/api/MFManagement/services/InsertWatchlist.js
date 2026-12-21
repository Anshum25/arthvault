const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const InsertWatchlist = async (account_code, isin, scheme_code, unique_no) => {
    try {
        const selectQuery = `
            SELECT COUNT(*) AS count 
            FROM frontend_mf_watchlist 
            WHERE account_code = ? AND isin = ? AND scheme_code = ? AND unique_code = ?
        `;
        const existingRecord = await ExecuteQuery(selectQuery, [account_code, isin, scheme_code, unique_no]);
        const recordCount = existingRecord[0].count;

        if (recordCount > 0) {
            return;
        }

        const insertQuery = `
            INSERT INTO frontend_mf_watchlist (account_code, isin, scheme_code, unique_code) 
            VALUES (?, ?, ?, ?)
        `;
        await ExecuteQuery(insertQuery, [account_code, isin, scheme_code, unique_no]);
    } catch (error) {
        throw error;
    }
};

module.exports = { InsertWatchlist };

