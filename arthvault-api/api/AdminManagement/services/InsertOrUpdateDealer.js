const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


async function InsertOrUpdateDealer(data) {
    try {
        const existingDealer = await ExecuteQuery('SELECT * FROM swiftfolios_dealer_accounts WHERE account_code = ?', [data.account_code]);
        if (existingDealer.length > 0) {

            await ExecuteQuery('UPDATE swiftfolios_dealer_accounts SET email = ?, mobile = ?, name = ? WHERE account_code = ?', [data['email'], data.mobile, data.name, data['account_code']]);
            return 'data updated successfully';
        } else {

            await ExecuteQuery('INSERT INTO swiftfolios_dealer_accounts (email, mobile, name, account_code) VALUES (?, ?, ?, ?)', [data['email'], data.mobile, data.name, data.account_code]);
            return 'data inserted successfully';
        }
    } catch (error) {
        throw error;
    }
}

module.exports = { InsertOrUpdateDealer };
