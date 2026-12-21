const jwt = require('jsonwebtoken');
const jwtsecret = process.env.JWT_SECRET;

async function GenerateJWTToken(account_code, advisor = "false") {

    return new Promise((resolve, reject) => {
        const payload = {
            id: account_code
        };
        const jwttoken = jwt.sign(payload, jwtsecret,
            { expiresIn: '8h' }
        );
        if (advisor === "true") {
            resolve({
                advisor: true,
                token: jwttoken
            })
        }
        else {
            resolve({
                token: jwttoken,
                advisor: false,
            })
        }
    })
}

module.exports = GenerateJWTToken;
