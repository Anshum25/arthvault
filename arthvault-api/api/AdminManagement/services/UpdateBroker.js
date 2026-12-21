const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const UpdateBroker = async (newData) => {
    try {
        const { type, broker, system, trading_method, contact1, contact2, contact3 } = newData;
        const selectQuery = `
            SELECT * FROM broker_contact
            WHERE broker = ?;
        `;

        const existingData = await ExecuteQuery(selectQuery, [broker]);

        if (existingData.length > 0) {
            const updateQuery = `
                UPDATE broker_contact
                SET type = ?, system = ?, trading_method = ?, contact1 = ?, contact2 = ?, contact3 = ?
                WHERE broker = ?;
            `;
            await ExecuteQuery(updateQuery, [type, system, trading_method, contact1, contact2, contact3, broker]);
        } else {
            const insertQuery = `
                INSERT INTO broker_contact (type, broker, system, trading_method, contact1, contact2, contact3)
                VALUES (?, ?, ?, ?, ?, ?, ?);
            `;
            await ExecuteQuery(insertQuery, [type, broker, system, trading_method, contact1, contact2, contact3]);
        }
    } catch (error) {
        throw error;
    }
};

module.exports = { UpdateBroker };

