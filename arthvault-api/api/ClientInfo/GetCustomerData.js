const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const GetSwiftAccount = require("./GetSwiftAccount");
const GetPortfolio = require("../Portfolios/controller/Portfolio");

async function GetCustomerData(account_code) {

    let account_data = await GetSwiftAccount(account_code);
    if (account_data.error) return { error: true }
    account_data = account_data.data;

    const snapshot = await GerCustomerSnapShot(account_code);

    return {
        error: false,
        account_data,
        snapshot
    }

}

async function GerCustomerSnapShot(account_code) {
    return new Promise(async (resolve, reject) => {
        let snapshot = {};
        const data = await GetPortfolio('', account_code);
        snapshot = {
            ...snapshot,
            investment_cost: data['sum'].costValueSum,
            assets: data['sum'].currentValueSum,
            profit_loss: data['sum'].profitLoss,
            total_returns: data['sum'].totalReturnSum,
            netflow: data['sum'].cashValue
        };

        const details = await GetCustomerOrderDetails(account_code);
        snapshot['transactions'] = parseInt(details['transactions']);
        snapshot['turnover'] = parseFloat(details['turnover']).toFixed(2);

        resolve(snapshot);

    });
}

async function GetCustomerOrderDetails(account_code) {

    return new Promise(async (resolve, reject) => {

        const sql = `SELECT COUNT(*) AS TOTAL, SUM(grossValue) AS TURNOVER FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Status='Complete'`;
        conn.query(sql, (err, result) => {
            if (err || result.length === 0) {
                resolve({
                    transactions: 0,
                    turnover: 0
                });
            }
            else {
                resolve({
                    transactions: result[0]['TOTAL'],
                    turnover: result[0]['TURNOVER'] || 0
                });
            }
        });
    });
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetCustomerData;
module.exports.GetCustomerData = GetCustomerData;
