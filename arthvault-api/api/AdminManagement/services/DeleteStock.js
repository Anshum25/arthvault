const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const DeleteStock = async (symbol) => {
    try {
        const deleteQuery = `
           DELETE FROM NSE_500_stockList WHERE Symbol = ?
        `;
        const data = await ExecuteQuery(deleteQuery, [symbol]);

        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = { DeleteStock };

