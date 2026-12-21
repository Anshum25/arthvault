const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const SearchMF = async (schemeName) => {
  const words = schemeName
    .trim()
    .split(/\s+/) // split by spaces
    .map((word) => `%${word}%`);

  const likeClauses = words
    .map((word) => `LOWER(SCHEME_NAME) LIKE '${word?.toLowerCase()}'`)
    .join(" AND ");
  try {
    const searchQuery = ` SELECT ISIN AS ISIN, SCHEME_NAME AS Scheme_Name, SCHEME_TYPE AS Scheme_Type, UNIQUE_SR_NO AS Unique_No, SCHEME_CODE AS Scheme_Code 
                          FROM mf_master_product
                          WHERE ${likeClauses}
                          AND NOT SCHEME_CODE LIKE '%L1'
                          AND PURCHASE_ALLOWED = 'Y'
                          AND REDEMPTION_ALLOWED = 'Y'`;
    console.log("Search Query:", searchQuery);
    const mutualFunds = await ExecuteQuery(searchQuery);
    return mutualFunds;
  } catch (error) {
    throw error;
  }
};

module.exports = { SearchMF };

