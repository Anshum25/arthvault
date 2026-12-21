const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetBrokerRoles = async () => {
    try {
        const selectQuery = `
            SELECT role_name, role_code FROM swiftfolios_roles WHERE role_type = 'BROKER' AND role_code != 'SU';
        `;
        const existingUserData = await ExecuteQuery(selectQuery);

        const roleNames = existingUserData.map(row => row.role_name);
        const roleMap = existingUserData.reduce((map, row) => {
            map[row.role_name] = row.role_code;
            return map;
        }, {});

        return { roleNames, roleMap };
    } catch (error) {
        throw error;
    }
};

module.exports = { GetBrokerRoles };

