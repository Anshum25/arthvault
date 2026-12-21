const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require('../../../connection/index');
const { encrypt } = require('../../Common/Crypt');

const titleCase = (string) => {
    if (!string) return ''
    return string.toLowerCase().replace(/\b\w/g, s => s.toUpperCase());
}

async function GetMACustomers(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT T3.*,T6.* FROM (SELECT T1.pan,T1.email,T1.account_code,T1.mobile,T1.name,T1.user_role 
            FROM swiftfolios_accounts AS T1 
            INNER JOIN customer_kyc AS T2 
            ON T1.account_code=T2.account_code 
            WHERE T1.super_user_code=${sqlEsc(account_code)} AND T2.status='Active') AS T3
            INNER JOIN (
            SELECT T4.scheme_id,T4.scheme_customer,T5.scheme_owner,T5.scheme_name 
            FROM customer_scheme_portfolios AS T4 
            INNER JOIN scheme_portfolios AS T5 ON T4.scheme_id = T5.scheme_id
            ) AS T6 ON T3.account_code = T6.scheme_customer`;

        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true
                });
            }
            else {

                let customers = JSON.parse(JSON.stringify(result));
                customers = customers.map((customer)=>{
                    return {
                        ...customer,
                        name: titleCase(customer.name),
                        customer_token: encrypt(customer.account_code)
                    }
                });
                resolve({
                    error: false,
                    customers: JSON.parse(JSON.stringify(customers))
                })
            }
        });

    });
}

module.exports = GetMACustomers;
