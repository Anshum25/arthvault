const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const GenerateAccountCode = require('../../Common/GenerateAccountCode');
const UserExists = require('../../Common/UserExists');

async function AddSuperUser(req, res) {
    const { pan, email, mobile, name } = req.body;
    const data = await AddUserToDB(pan, email, mobile, name)
    res.json(data);
}

async function AddUserToDB(pan, email, mobile, name) {

    const user_exists = await UserExists(email);
    if (user_exists) {
        return {
            error: true,
            message: 'user already exists'
        }
    }
    else {

        const user_role = 'SU';
        const account_code = await GenerateAccountCode(user_role);

        return new Promise((resolve, reject) => {
            conn.query(`INSERT INTO swiftfolios_accounts (pan,name,mobile,email,user_role,account_code) VALUES (${sqlEsc(pan)},${sqlEsc(name)},${sqlEsc(mobile)},${sqlEsc(email)},${sqlEsc(user_role)},${sqlEsc(account_code)})`, (err, result) => {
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

}

module.exports = AddSuperUser;
