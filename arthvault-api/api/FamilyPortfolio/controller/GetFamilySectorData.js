const { GetBulkSector } = require("../../Portfolios/controller/Sector");
const {GetFamilyPortfolioCustomers} = require("./GetFamilyPortfolioCustomers");

async function GetFamilySectorData(portfolio_id, extra_account_codes = []) {
    const account_codes = await GetFamilyPortfolioCustomers(portfolio_id);
    const sector = await GetBulkSector([...account_codes, ...extra_account_codes]);
    return {
        error: false,
        portfolio_id,
        sector
    }
}

module.exports = GetFamilySectorData;
