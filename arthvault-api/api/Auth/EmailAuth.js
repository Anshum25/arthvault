const jwt = require('jsonwebtoken');
const jwtsecret = process.env.JWT_SECRET;

async function EmailAuth(req, res, next) {

    const token = req.cookies.auth_token || req.query.auth_token;

    if (!token) {
        res.status(200).json({
            error: true,
            message: 'Unauthorized: No token provided'
        });
    } else {
        jwt.verify(token, jwtsecret, { algorithms: ['HS256'] }, async function (err, decoded) {

            // Email-OTP tokens carry an email address as id; reject other token types.
            const id = decoded && decoded.id;
            if (!err && (typeof id !== 'string' || id.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id))) {
                err = new Error('not an email token');
            }

            if (err) {
                res.status(200).json({
                    error: true,
                    message: 'Unauthorized: Invalid Token'
                });
            } else {
                const email = decoded.id;
                req.email = email;
                next();
            }
        });
    }
}

module.exports = EmailAuth;
