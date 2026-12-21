const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index")

async function GenerateAccountCode(role) {
    return new Promise(async (resolve, reject) => {
        const codes = await GetExistingAccountCodes(role);
        if (!codes) {
            resolve(false);
        }
        else {
            const account_code = role + GenerateRandom(codes).toString();
            resolve(account_code);
        }
    })
}

function GenerateRandom(exceptions = []) {
    const min = 1000000;
    const max = 9999999;

    var number = Math.floor(Math.random() * (max - min + 1)) + min;
    return (exceptions.includes(number)) ? GenerateRandom(exceptions) : number;
}

async function GetExistingAccountCodes(role) {
    return new Promise((resolve, reject) => {
        conn.query(`SELECT account_code from swiftfolios_accounts WHERE user_role=${sqlEsc(role)}`, (err, result) => {
            if (err) {
                resolve(false);
            }
            else {
                resolve(result.map((r) => parseInt(r.account_code.split(role)[1])));
            }
        });
    })
}

module.exports = GenerateAccountCode;
