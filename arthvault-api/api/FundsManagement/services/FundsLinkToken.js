const jwt = require("jsonwebtoken");

// Signed, expiring token for the broker's "view / confirm funds request" link.
// The link must carry this token instead of the raw (sequential) request_id.
const TYPE = "funds_request";

function CreateFundsLinkToken(request_id, expiresIn = "7d") {
  return jwt.sign({ typ: TYPE, rid: String(request_id) }, process.env.JWT_SECRET, { expiresIn });
}

function RequestIdFromFundsLinkToken(token) {
  if (typeof token !== "string" || !token || token.length > 2048 || !process.env.JWT_SECRET) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    return decoded && decoded.typ === TYPE && /^\d+$/.test(String(decoded.rid)) ? String(decoded.rid) : null;
  } catch (err) {
    return null;
  }
}

module.exports = { CreateFundsLinkToken, RequestIdFromFundsLinkToken };
