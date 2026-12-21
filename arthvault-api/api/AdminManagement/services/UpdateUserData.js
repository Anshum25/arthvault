const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const UpdateUserData = async (userData1) => {
    return new Promise(async (resolve, reject) => {
        const pan = userData1.pan;
        const { startemail, ...userData } = userData1;
        try {
            const updateFields = Object.keys(userData)
                .filter(key => userData[key] !== null) // Exclude keys with null values
                .map(key => `${key} = ?`)
                .join(', ');
            const updateValues = Object.values(userData)
                .filter(value => value !== null && value !== undefined); // Exclude null or undefined values
            const updateQuery = `
                    UPDATE user_accounts
                    SET ${updateFields} , activation_date = CONVERT_TZ(NOW(), '+00:00', '+05:30')
                    WHERE pan = ? AND primaryemail = ?
                `;
            const updateParams = [...updateValues, pan, startemail];
            await ExecuteQuery(updateQuery, updateParams);
            resolve('User data updated successfully.');

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { UpdateUserData };

