const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const SearchUser = async (query) => {
    try {
        const searchQuery = `
        SELECT pan, account_code, name
        FROM swiftfolios_accounts
        WHERE (LOWER(name) LIKE LOWER(?) OR LOWER(pan) = LOWER(?))
        AND status = 'Activated'
        AND user_role IN ('BRC', 'MAC');
        `;
        const searchString = `%${query.toLowerCase()}%`;
        const user_info = await ExecuteQuery(searchQuery, [searchString, searchString]);
        return user_info;
    } catch (error) {
        throw error;
    }
};

module.exports = { SearchUser };

