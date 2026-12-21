const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const GetCategory = async () => {
  try {

    const selectIsinQuery = `SELECT ISIN
                                    FROM mf_master_product
                                    WHERE NOT SCHEME_CODE LIKE '%L1'
                                    AND PURCHASE_ALLOWED = 'Y'
                                    AND REDEMPTION_ALLOWED = 'Y'`;
    const isin_data = await ExecuteQuery(selectIsinQuery);

    const isins = isin_data?.map(i => i?.ISIN);

    const selectQuery = `
  SELECT DISTINCT
    SUBSTRING_INDEX(
      SUBSTRING_INDEX(category, '(', -1),
      ')', 1
    ) AS Scheme_Category
  FROM mf_master_schemecategory;
`;
    const data = await ExecuteQuery(selectQuery);
    const categories = data.map(row => row.Scheme_Category);
    categories.sort();
    return categories;
  } catch (error) {
    throw error;
  }
};

module.exports = { GetCategory };

