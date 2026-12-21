const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const { encrypt } = require('../../Common/Crypt');

async function AddKYCCustomer(account_code, super_user_code, pan) {
    const check = await CheckCustomer(super_user_code, pan);
    if (check) {
        return {
            error: true,
            exists: true
        }
    }

    const data = await AddCustomer(account_code, super_user_code, pan);
    return data;
}

async function CheckCustomer(super_user_code, pan) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM customer_kyc WHERE pan=${sqlEsc(pan)} AND super_user_code=${sqlEsc(super_user_code)}`;
        conn.query(sql, (err, result) => {
            if (!err && result.length === 0) {
                resolve(false);
            }
            else if (!err && result.length > 0) {
                resolve(true);
            }
            else {
                resolve(true);
            }
        });
    });
}

async function AddCustomer(account_code, super_user_code, pan) {

    const token = encrypt(pan);

    return new Promise((resolve, reject) => {
        const sql = `INSERT INTO customer_kyc (account_code,super_user_code,pan,kyc_form_id,status) VALUES (${sqlEsc(account_code)},${sqlEsc(super_user_code)},${sqlEsc(pan)},${sqlEsc(token)},'Pending')`;
        conn.query(sql, (err, result) => {
            if (err) {
                console.log(err);
                resolve(false);
            }
            else {
                resolve(true);
            }
        });
    });
}

module.exports = AddKYCCustomer;
