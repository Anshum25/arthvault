const GetUserTransactions = require('./GetUserTransactions');

async function GetTransactions(req,res)
{
    const { super_user_code, user_role_type, account_code } = req;
    console.log(super_user_code, user_role_type, account_code)

    if (super_user_code)
    {
      const ordersdata = await GetUserTransactions(user_role_type,account_code);
      res.json(ordersdata);

    }
    else
    {
        res.json({
            error : true
        })
    }

}

module.exports = GetTransactions;
