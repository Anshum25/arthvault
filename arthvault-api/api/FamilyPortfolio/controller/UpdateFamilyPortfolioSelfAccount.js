const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");

const UpdateFamilyPortfolioSelfAccount = async (portfolio_id, include_self) => {
  const query = `UPDATE family_portfolios SET include_self=${include_self} WHERE portfolio_id=${sqlEsc(portfolio_id)} `;

  try {
    await queryAsync(query);
    return {
      error: false,
    };
  } catch (err) {
    return {
      error: true,
    };
  }
};

module.exports = UpdateFamilyPortfolioSelfAccount;

