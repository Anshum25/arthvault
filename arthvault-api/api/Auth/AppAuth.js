const brand = require("../../config/brand");
const jwt = require("jsonwebtoken");
const jwtsecret = process.env.JWT_SECRET;

async function AppAuth(req, res, next) {

  const token = req.query.token;

  if (!token) {
    res.status(200).redirect(`${brand.APP_URL}/404`);
  } else {
    jwt.verify(token, jwtsecret, async function (err, decoded) {
      if (err) {
        res.status(200).redirect(`${brand.APP_URL}/404`);
      } else {
        const pan_number = decoded.id;
        req.pan_number = pan_number;
        next();
      }
    });
  }
}

module.exports = AppAuth;

