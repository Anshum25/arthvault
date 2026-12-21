const {conn} = require('./connection');
const jwt = require('jsonwebtoken');
const path = require('path');

const jwtsecret = process.env.JWT_SECRET;

async function authenticate(token, advisor)
{
    // const token = req.query.token;
    
    return new Promise((resolve, reject) => {
        if (!token || typeof token !== 'string') {
            resolve({
                error: true,
                message: 'Unauthorized : No token provided'
            })
        }
        else {
            const query = 'SELECT * FROM frontend_token WHERE token = ? LIMIT 1';
            conn.query(query, [token], (err, result) => {
                if (err) console.error('authenticate:', err.message);
                if (!err && result.length > 0) {
                    const userinfo = result[0];

                    const payload = {
                        id: userinfo['pan']
                    };
                    const jwttoken = jwt.sign(payload, jwtsecret,
                        { expiresIn: '8h' }
                    );
                    if (advisor === "true") {
                        resolve({
                            error: false,
                            advisor: true,
                            token: jwttoken
                        })
                    }
                    else {
                        resolve({
                            error: false,
                            token: jwttoken,
                            advisor: false,
                        })
                    }
                    
                }
                else {
                    resolve({
                        error: true,
                        message: 'Invalid or expired token'
                    })

                }
            })
        }
    })
}



module.exports = authenticate;
