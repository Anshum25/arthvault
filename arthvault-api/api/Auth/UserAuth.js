const jwt = require('jsonwebtoken');
const jwtsecret = process.env.JWT_SECRET;
const GetSwiftAccount = require('../ClientInfo/GetSwiftAccount');
const { GetRoleInfoFromCode } = require('../Common/UserRoles');

async function UserAuth(req, res, next) {

    let token = req.cookies.token;
    if (!token || token === 'false') {
        token = req.query.token;
    }

    if (!token) {
        res.status(200).json({
            error: true,
            message: 'Unauthorized: No token provided'
        });
    } else {
        jwt.verify(token, jwtsecret, async function (err, decoded) {

            // console.log(err, decoded);

            if (err) {
                res.status(200).json({
                    error: true,
                    message: 'Unauthorized: Invalid Token'
                });
            } else {

                const account_code = decoded.id;
                const account = await GetSwiftAccount(account_code);

                if (account.error) {
                    res.status(200).json({
                        error: true,
                        message: 'Unauthorized: Invalid Client'
                    });
                }
                else {

                    const { account_code, user_role, super_user_code } = account.data;

                    let role_type = 'OTHER';
                    const role_info = await GetRoleInfoFromCode(user_role);

                    if (role_info) {
                        role_type = role_info.role_type;
                    }

                    req.account_code = account_code;
                    req.user_role = user_role;
                    req.user_role_type = role_type;
                    req.super_user_code = super_user_code || account_code;

                    next();
                }

            }
        });
    }
}

module.exports = UserAuth;
