const { GetTradeInfo } = require("./ManagedOrders");

async function GetTrade(req, res) {
  const { account_code, user_role_type, order_id } = req.query;
  const data = await GetTradeInfo(account_code, user_role_type, order_id);
  res.json(data);
}

module.exports = GetTrade;

