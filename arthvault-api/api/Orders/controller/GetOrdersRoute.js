const GetUserOrdersRoute = require("./GetUserOrdersRoute");

async function GetOrdersRoute(req, res) {
  const { super_user_code, user_role_type, account_code } = req;

  if (super_user_code) {
    const ordersdata = await GetUserOrdersRoute(user_role_type,account_code);
    res.json(ordersdata);
  } else {
    res.json({
      error: true,
    });
  }
}

module.exports = GetOrdersRoute;

