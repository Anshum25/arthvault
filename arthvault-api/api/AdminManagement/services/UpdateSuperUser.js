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

const UpdateUserData = async (superUser, brokers) => {
    try {
        await UpdateUser(superUser);

        for (const broker of brokers) {
            await UpdateUser(broker);
        }
    } catch (error) {
        throw error;
    }
};

const UpdateUser = async (userData) => {
    try {
        const { pan, name, mobile, email, user_role, super_user_code, status, startemail } = userData;
        const account_code = await generateAccountCode(user_role, userData.account_code);
        const updateQuery = `
            UPDATE swiftfolios_accounts
            SET name = ?, mobile = ?, email = ?, user_role = ?, account_code = ?, super_user_code = ?, status = ?
            WHERE pan = ? AND email = ?;
        `;
        await ExecuteQuery(updateQuery, [name, mobile, email, user_role, account_code, super_user_code, status, pan, startemail]);
    } catch (error) {
        throw error;
    }
};

module.exports = { UpdateUserData };

