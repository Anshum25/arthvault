const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const navCache = {};

const GetNav = async (isin) => {
    try {
        if (navCache[isin]) {
            return navCache[isin];
        }
        const selectDataQuery = `
            SELECT *
            FROM mf_master_nav_price
            WHERE isin = ?
        `;
        const queryParams = [isin];
        const result = await ExecuteQuery(selectDataQuery, queryParams);

        if (result.length > 0) {
            const navDetails = { nav: result[0].price, change: (parseFloat(result[0].percentage_change) * 100).toFixed(2) };
            navCache[isin] = navDetails;
            return navDetails;
        }
        else {
            console.log("No Data Found For ISIN ", isin);
            return { nav: 0, change: 0 };
        }
    } catch (error) {
        throw error;
    }
};

module.exports = { GetNav };




