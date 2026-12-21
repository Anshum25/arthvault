const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetCustomerActivationData = async () => {
    try {
        const selectQuery = `
            SELECT 
                sva.account_code,
                sva.vertical,
                sva.input_timestamp,
                sva.status,
                sva.activation_timestamp,
                sa.pan,
                sa.mobile,
                sa.email,
                sa.name
            FROM 
                swiftfolios_vertical_activation sva
            INNER JOIN 
                swiftfolios_accounts sa ON sva.account_code = sa.account_code
            ORDER BY 
                sva.input_timestamp DESC;
        `;

        const data = await ExecuteQuery(selectQuery);
        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetCustomerActivationData };

