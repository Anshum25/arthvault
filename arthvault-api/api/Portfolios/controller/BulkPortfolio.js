const { GetBulkPortfolio } = require("./GetPortfolio");

async function BulkPortfolio(account_codes) {
    const data = await GetBulkPortfolio(account_codes);
    return data;
}


module.exports = BulkPortfolio;
