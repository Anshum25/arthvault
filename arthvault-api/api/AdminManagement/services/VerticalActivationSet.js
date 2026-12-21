const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const VerticalActivationSet = async ({ old_code, accountCode, vertical, status }) => {
    return new Promise(async (resolve, reject) => {
        const insertQuery = `INSERT INTO swiftfolios_vertical_activation (account_code, vertical, status, input_timestamp, activation_timestamp) VALUES (?, ?, ?, CONVERT_TZ(NOW(), '+00:00', '+05:30'), CONVERT_TZ(NOW(), '+00:00', '+05:30'));`;
        const deleteQuery = `DELETE FROM swiftfolios_vertical_activation WHERE account_code = ?;`;
        try {
            if (old_code === null) {
                await ExecuteQuery(deleteQuery, [accountCode]);
                await ExecuteQuery(insertQuery, [accountCode, vertical, status]);
                resolve({ message: 'Data inserted successfully' });
            } else {
                await ExecuteQuery(deleteQuery, [old_code]);
                await ExecuteQuery(deleteQuery, [accountCode]);
                await ExecuteQuery(insertQuery, [accountCode, vertical, status]);
                resolve({ message: 'Data updated successfully' });
            }
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { VerticalActivationSet };

