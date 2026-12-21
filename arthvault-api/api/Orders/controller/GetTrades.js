const GetUserTrades = require("./GetUserTrades");

async function GetTrades(req, res) {
  const { super_user_code, user_role_type, account_code } = req;

  if (super_user_code) {
    const ordersdata = await GetUserTrades(user_role_type, account_code);
    res.json(ordersdata);
  } else {
    res.json({
      error: true,
    });
  }
}

module.exports = GetTrades;

