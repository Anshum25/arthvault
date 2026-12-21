const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");

async function GetFamilyPortfolioCustomers(portfolio_id) {
  return new Promise(async (resolve, reject) => {
    try {
      const query = `SELECT * FROM customer_family_portfolios WHERE portfolio_id=${sqlEsc(portfolio_id)} AND portfolio_customer_status='active'`;
      const data = await queryAsync(query);
      const customers = data
        ? data.map((d) => {
            return d.portfolio_customer;
          })
        : [];
      const self_account = await AddSelfAccount(portfolio_id);
      resolve([...customers, ...self_account]);
    } catch (err) {
      resolve([]);
    }
  });
}

async function AddSelfAccount(portfolio_id) {
  return new Promise(async (resolve, reject) => {
    try {
      const query = `SELECT * FROM family_portfolios WHERE portfolio_id=${sqlEsc(portfolio_id)} LIMIT 1`;
      const data = await queryAsync(query);
      const acc = data?.[0];
      const self_account = acc?.include_self ? acc?.portfolio_owner : null;
      resolve(acc?.include_self ? [self_account] : []);
    } catch (err) {
      resolve([]);
    }
  });
}

module.exports = {GetFamilyPortfolioCustomers , AddSelfAccount};
