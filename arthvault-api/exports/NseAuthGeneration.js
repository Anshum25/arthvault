const crypto = require("crypto");
const https = require("https");

// Credentials for the NSE Invest API come from .env (see .env.example).
const {
  NSE_INVEST_API_SECRET_USER,
  NSE_INVEST_API_KEY_MEMBER,
  NSE_INVEST_LOGIN_USERID,
  NSE_INVEST_MEMBER_CODE,
} = process.env;

function generateAuthorizationToken() {
  const separator = '|';
  const randomNumber = Math.floor(Math.random() * 1e10) + 1;
  const plainText = `${NSE_INVEST_API_SECRET_USER}${separator}${randomNumber}`;

  const iv = crypto.randomBytes(16);
  const salt = crypto.randomBytes(16);

  const key = crypto.pbkdf2Sync(NSE_INVEST_API_KEY_MEMBER, salt, 1000, 16, 'sha1'); // AES-128

  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  let encrypted = cipher.update(plainText, 'utf8', 'base64');
  encrypted += cipher.final('base64');

  const combined = `${iv.toString('hex')}::${salt.toString('hex')}::${encrypted}`;
  const encryptedPassword = Buffer.from(combined).toString('base64');

  return Buffer.from(`${NSE_INVEST_LOGIN_USERID}:${encryptedPassword}`).toString('base64');
}

function createTLSAgent() {
  return new https.Agent({
    minVersion: 'TLSv1.3',
    maxVersion: 'TLSv1.3',
    ciphers: 'TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256',
    honorCipherOrder: true,
    secureOptions:
      crypto.constants.SSL_OP_NO_TLSv1 |
      crypto.constants.SSL_OP_NO_TLSv1_1 |
      crypto.constants.SSL_OP_NO_TLSv1_2,
  });
}

function buildHeaders(authToken) {
  return {
    'Content-Type': 'application/json',
    'memberId': NSE_INVEST_MEMBER_CODE,
    'Authorization': `Basic ${authToken}`,
    'Host': 'www.nseinvest.com',
    'Accept-Encoding': 'gzip, deflate, br',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/115.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US',
    'Accept': '*/*',
    'Connection': 'keep-alive',
    'Cookie': '',
    'Referer': ''
  };
}

module.exports = {
  generateAuthorizationToken,
  createTLSAgent,
  buildHeaders,
};
