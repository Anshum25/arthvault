const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


async function InsertOrUpdateStock(stock) {
    try {
        const existingStock = await ExecuteQuery('SELECT * FROM NSE_500_stockList WHERE Symbol = ?', [stock.Symbol]);
        if (existingStock.length > 0) {

            await ExecuteQuery('UPDATE NSE_500_stockList SET `Company Name` = ?, Industry = ?, Series = ?, `ISIN Code` = ? WHERE Symbol = ?', [stock['Company Name'], stock.Industry, stock.Series, stock['ISIN Code'], stock.Symbol]);
            return 'Stock updated successfully';
        } else {

            await ExecuteQuery('INSERT INTO NSE_500_stockList (`Company Name`, Industry, Symbol, Series, `ISIN Code`) VALUES (?, ?, ?, ?, ?)', [stock['Company Name'], stock.Industry, stock.Symbol, stock.Series, stock['ISIN Code']]);
            return 'Stock inserted successfully';
        }
    } catch (error) {
        throw error;
    }
}

module.exports = { InsertOrUpdateStock };
