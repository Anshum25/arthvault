const BulkPortfolio = require("../../Portfolios/controller/BulkPortfolio");
const {GetFamilyPortfolioCustomers} = require("./GetFamilyPortfolioCustomers");

async function GetFamilyPortfolioData(portfolio_id) {
  const account_codes = await GetFamilyPortfolioCustomers(portfolio_id);
  const portfolio = await BulkPortfolio(account_codes);
  return {
    error: false,
    portfolio_id,
    portfolio,
  };
}

module.exports = GetFamilyPortfolioData;
