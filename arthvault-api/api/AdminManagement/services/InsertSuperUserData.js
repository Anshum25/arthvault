const { ExecuteQuery } = require('../../../exports/ExecuteQuery');
const { GetAccountCode } = require("./GetAccountCode");

const generateAccountCode = async (role, code) => {
    let roleCode;
    let isUnique = false;
    const roles = await GetAccountCode();
    if (code && code.startsWith(role)) {
        return code;
    }
    do {
        roleCode = `${role}${Math.floor(1000000 + Math.random() * 9000000)}`;
        isUnique = !roles.includes(roleCode);
    } while (!isUnique);

    return roleCode;
};


const InsertSuperUserData = (userData) => {
    return new Promise(async (resolve, reject) => {
        try {
            const { pan, name, mobile, email } = userData;
            const account_code = await generateAccountCode("SU", null);
            const insertQuery = `
                INSERT INTO swiftfolios_accounts (name, mobile, email, user_role, account_code, status, pan)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            await ExecuteQuery(insertQuery, [name, mobile, email, "SU", account_code, "Activated", pan]);
            resolve(account_code);
        } catch (error) {
            reject(error);
        }
    });
};


module.exports = { InsertSuperUserData };

