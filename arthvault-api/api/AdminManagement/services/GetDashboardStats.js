const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const GetDashboardStats = async () => {
    try {
        const selectQuery = `
            SELECT 
                SUM(CAST(Net AS DECIMAL(10, 2))) AS total_net,
                SUM(CAST(Brokerage AS DECIMAL(10, 2))) AS total_brokerage
            FROM 
                order_book
            WHERE 
                Status = 'Complete';
        `;

        const data = await ExecuteQuery(selectQuery);

        const query = `SELECT 
    COUNT(*) AS total_accounts,
    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS total_pending_accounts
FROM 
    swiftfolios_accounts;
`

        const data1 = await ExecuteQuery(query);
        return {
            total_net: data[0].total_net,
            total_brokerage: data[0].total_brokerage,
            total_accounts: data1[0].total_accounts,
            total_pending_accounts: data1[0].total_pending_accounts,
        };
    } catch (error) {
        throw error;
    }
};

module.exports = { GetDashboardStats };

