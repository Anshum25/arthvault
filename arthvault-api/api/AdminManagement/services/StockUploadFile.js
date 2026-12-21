const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

async function StockUploadFile(file) {
    try {
        const filePath = path.join(__dirname + `../../../Uploads/${file}`);
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        fs.unlink((path.join(__dirname + `../../../Uploads/${file}`)), (err) => { console.log(err) });

        const requiredFields = ['Company Name', 'Industry', 'Symbol', 'Series', 'ISIN Code'];

        for (const stock of json) {
            for (const field of requiredFields) {
                if (!stock[field]) {
                    throw new Error(`Missing required field "${field}" in the data`);
                }
            }
        }

        const existingSymbolsQuery = 'SELECT Symbol FROM NSE_500_stockList';
        const existingSymbolsResult = await ExecuteQuery(existingSymbolsQuery);
        const existingSymbols = existingSymbolsResult.map(row => row.Symbol);

        const newData = json.filter(stock => !existingSymbols.includes(stock.Symbol));

        for (const stock of newData) {
            await ExecuteQuery(
                'INSERT INTO NSE_500_stockList (`Company Name`, Industry, Symbol, Series, `ISIN Code`) VALUES (?, ?, ?, ?, ?)',
                [stock['Company Name'], stock.Industry, stock.Symbol, stock.Series, stock['ISIN Code']]
            );
        }

    } catch (error) {
        throw error;
    }
}

module.exports = { StockUploadFile };
