const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetSuperUserData = async () => {
    try {
        let finalData = [];
        const selectQuery = `
            SELECT *,email AS startemail FROM swiftfolios_accounts WHERE user_role = 'SU';
        `;
        const existingUserData = await ExecuteQuery(selectQuery);


        for (let i = 0; i < existingUserData.length; i++) {
            const code = existingUserData[i].account_code;
            const query = `
    SELECT sa.* , sr.role_name , sr.role_type,sa.email AS startemail
    FROM swiftfolios_accounts sa
    JOIN swiftfolios_roles sr ON sa.user_role = sr.role_code
    WHERE sa.super_user_code = ${sqlEsc(code)} 
    AND sr.role_type = 'BROKER';
`;

            const data = await ExecuteQuery(query);

            finalData.push({
                superUser: existingUserData[i],
                brokers: data
            });
        }

        return finalData;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetSuperUserData };

