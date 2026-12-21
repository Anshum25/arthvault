/* [missing line] */
/* [missing line] */
const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const ValidateSuperUserData = async (mobile, pan, email) => {
    try {
        const mobileQuery = `
            SELECT COUNT(*) AS count
            FROM swiftfolios_accounts
            WHERE mobile = ? AND user_role = 'SU'
        `;
        const panQuery = `
            SELECT COUNT(*) AS count
            FROM swiftfolios_accounts
            WHERE pan = ? AND user_role = 'SU'
        `;
        const emailQuery = `
            SELECT COUNT(*) AS count
            FROM swiftfolios_accounts
            WHERE email = ? AND user_role = 'SU'
        `;
        const mobileCount = await ExecuteQuery(mobileQuery, [mobile]);
        const panCount = await ExecuteQuery(panQuery, [pan]);
        const emailCount = await ExecuteQuery(emailQuery, [email]);

        if (mobileCount[0].count > 0) {
            return "mobile";
        } else if (panCount[0].count > 0) {
            return "pan";
        } else if (emailCount[0].count > 0) {
            return "email";
        } else {
            return null;
        }
    } catch (error) {
        throw error;
    }
};

module.exports = { ValidateSuperUserData };

