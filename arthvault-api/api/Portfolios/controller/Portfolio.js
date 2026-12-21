const { GetCustomerPortfolio } = require("./GetPortfolio");

//function to return response to the client
async function GetPortfolio(portfolioName, account_code) {
  const data = await GetCustomerPortfolio(account_code);
  return data;
}

module.exports = GetPortfolio;

