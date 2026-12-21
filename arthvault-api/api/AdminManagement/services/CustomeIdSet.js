const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { SwiftEncryptText } = require('../../../exports/SwiftEncrypt');

const CustomerIdSet = async ({ old_code, accountCode, customer_id, customer_password }) => {
    const pass = SwiftEncryptText(customer_password);
    return new Promise(async (resolve, reject) => {
        const insertQuery = `INSERT INTO swiftfolios_customer_accounts (account_code, customer_id ,customer_password) VALUES (?, ?,?);`;
        const deleteQuery = `DELETE FROM swiftfolios_customer_accounts WHERE account_code = ?;`;
        try {
            if (old_code === null) {
                await ExecuteQuery(insertQuery, [accountCode, customer_id, pass]);
                resolve({ message: 'Data inserted successfully' });
            } else {
                await ExecuteQuery(deleteQuery, [old_code]);
                await ExecuteQuery(insertQuery, [accountCode, customer_id, pass]);
                resolve({ message: 'Data updated successfully' });
            }
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { CustomerIdSet };

