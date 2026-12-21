const crypto = require('crypto');

function SwiftEncryptText(text) {
  const { APP_ENCRYPTION_KEY, APP_ENCRYPTION_IV } = process.env;
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(APP_ENCRYPTION_KEY),
    APP_ENCRYPTION_IV
  );
  let encrypted = cipher.update(text, null, "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}


module.exports = { SwiftEncryptText }
