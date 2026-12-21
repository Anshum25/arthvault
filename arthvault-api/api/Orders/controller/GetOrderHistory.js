const { GetHistory } = require('./ManagedOrders');

async function GetOrderHistory(req, res) {
    const { super_user_code, user_role_type, account_code } = req;
    let user_code = user_role_type === 'BROKER' ? super_user_code : account_code;
    const data = await GetHistory(user_role_type, user_code);
    res.json({
        error: false,
        history: data
    })
}

module.exports = GetOrderHistory;
