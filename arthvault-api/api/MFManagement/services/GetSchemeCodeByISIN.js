const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const getSchemeCategoryByISIN = async (ISIN) => {
  try {
    const [rows] = await ExecuteQuery(
      'SELECT category FROM `mf_master_schemecategory` WHERE ISIN = ?',
      [ISIN]
    );
 
    return rows.category;
  } catch (error) {
    console.error('Database query error:', error);
    return null;
  }
};

module.exports = { getSchemeCategoryByISIN }
