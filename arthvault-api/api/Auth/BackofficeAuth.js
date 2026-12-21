const jwt = require('jsonwebtoken');
const GetAccount = require('../Backoffice/services/GetAccount');
const jwtsecret = process.env.JWT_SECRET;

async function BackofficeAuth(req, res, next) {

    const token = req.cookies.back_token || req.query.back_token;

    if (!token) {
        res.status(200).json({
            error: true,
            message: 'Unauthorized: No token provided'
        });
    } else {
        jwt.verify(token, jwtsecret, async function (err, decoded) {

            if (err) {
                res.status(200).json({
                    error: true,
                    message: 'Unauthorized: Invalid Token'
                });
            } else {

                const account_code = decoded.id;
                const account = await GetAccount(account_code);

                if (account.error) {
                    res.status(200).json({
                        error: true,
                        message: 'Unauthorized: Invalid Client'
                    });
                }
                else {
                    req.account_code = account_code;
                    req.account = account;

                    next();
                }

            }
        });
    }
}

module.exports = BackofficeAuth;
