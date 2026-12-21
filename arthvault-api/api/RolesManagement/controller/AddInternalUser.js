const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const ValidateOTP = require("../../AccessManagement/controller/ValidateOTP");
const UserExists = require('../../Common/UserExists');
const GenerateAccountCode = require('../../Common/GenerateAccountCode');

async function AddInternalUser(account_code, user) {
    return new Promise(async (resolve, reject) => {
        const { role, pan, name, mobile, email, otp } = user;
        const check = await ValidateOTP(email, otp, "OTHER");
        if (check.error) {
            resolve({ error: true, message: 'invalidotp' });
        }
        else {
            const exists = await UserExists(email);
            if (exists) {
                resolve({
                    error: true,
                    message: 'accounterror'
                });
            }
            else {
                const data = await AddNewUser(account_code, role, pan, name, mobile, email);
                resolve({ ...data });
            }
        }
    })
}

async function AddNewUser(super_user_code, user_role, pan, name, mobile, email) {

    const account_code = await GenerateAccountCode(user_role);

    return new Promise((resolve, reject) => {
        conn.query(`INSERT INTO swiftfolios_accounts (pan,name,mobile,email,user_role,account_code,super_user_code) VALUES (${sqlEsc(pan)},${sqlEsc(name)},${sqlEsc(mobile)},${sqlEsc(email)},${sqlEsc(user_role)},${sqlEsc(account_code)},${sqlEsc(super_user_code)})`, (err, result) => {
            if (!err) {
                resolve({
                    error: false
                });
            }
            else {
                resolve({
                    error: true,
                    message: 'something went wrong'
                });
            }
        });
    });
}

module.exports = AddInternalUser;
