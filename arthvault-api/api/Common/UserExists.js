const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");

async function UserExists(email) {
    return new Promise((resolve, reject) => {
        conn.query(`SELECT * FROM swiftfolios_accounts WHERE email=${sqlEsc(email)}`, (err, result) => {
            if (err || result.length > 0) {
                resolve(true);
            }
            resolve(false)
        })
    });
}

module.exports = UserExists;
