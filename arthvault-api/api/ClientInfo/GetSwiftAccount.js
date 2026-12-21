const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');
const { encrypt } = require('../Common/Crypt');
const GetUserBrokers = require('./GetUserBrokers');


async function GetSwiftAccount(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT T1.pan,T1.name,T1.mobile,T1.email,T1.user_role,T1.account_code,T1.super_user_code FROM swiftfolios_accounts AS T1 WHERE T1.account_code=${sqlEsc(account_code)} LIMIT 1`;
        conn.query(sql, async (err, result) => {
            if (err || result.length === 0) {
                resolve({
                    error: true
                });
            }
            else {
                let customer = JSON.parse(JSON.stringify(result[0]));
                const {account_code} = customer;
                customer['customer_token'] = encrypt(account_code);

                const brokers = await GetUserBrokers(account_code);
                customer['brokers'] = brokers;

                resolve({
                    error: false,
                    data: customer
                });
            }
        });
    });
}

module.exports = GetSwiftAccount;
