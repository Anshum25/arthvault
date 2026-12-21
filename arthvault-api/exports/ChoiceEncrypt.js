const crypto = require("crypto");

function EncryptText(text) {
  const { CHOICE_ENCRYPTION_KEY, CHOICE_ENCRYPTION_IV } = process.env;
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(CHOICE_ENCRYPTION_KEY),
    CHOICE_ENCRYPTION_IV
  );
  let encrypted = cipher.update(text, null, "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}

module.exports = { EncryptText };

