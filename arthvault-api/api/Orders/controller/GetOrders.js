const GetUserOrders = require("./GetUserOrders");

async function GetOrders(req, res) {
  const { super_user_code, user_role_type, account_code } = req;

  if (super_user_code) {
    const ordersdata = await GetUserOrders(user_role_type, account_code);
    res.json(ordersdata);
  } else {
    res.json({
      error: true,
    });
  }
}

module.exports = GetOrders;

