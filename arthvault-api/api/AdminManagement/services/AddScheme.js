const { ExecuteQuery } = require('../../../exports/ExecuteQuery');

const AddScheme = async (schemeArray) => {
    try {
        for (const scheme of schemeArray) {
            const { scheme_id, scheme_owner, scheme_name, scheme_status } = scheme;

            const selectQuery = `
                SELECT * FROM scheme_portfolios WHERE scheme_id = ?
            `;
            const existingScheme = await ExecuteQuery(selectQuery, [scheme_id]);

            if (existingScheme.length === 0) {
                const insertQuery = `
                    INSERT INTO scheme_portfolios (scheme_id, scheme_owner, scheme_name, scheme_status)
                    VALUES (?, ?, ?, ?)
                `;
                await ExecuteQuery(insertQuery, [scheme_id, scheme_owner, scheme_name, scheme_status]);
            }
        }

        return "All schemes processed.";
    } catch (error) {
        throw error;
    }
};

module.exports = { AddScheme };

