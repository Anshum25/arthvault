const crypto = require('crypto');

const algorithm = 'aes-256-cbc';


const CRYPT_KEY = process.env.CRYPTO_KEY;
const CRYPT_IV = process.env.CRYPTO_IV;

const key = Buffer.from(CRYPT_KEY.padEnd(32, "\0"));
const iv = Buffer.from(CRYPT_IV.padEnd(16, "\0"));


function encrypt(text) {
    try {
        let cipher = crypto.createCipheriv(algorithm, Buffer.from(key), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        return encrypted.toString('hex');
    }
    catch (e) {
        return false;
    }
}

function decrypt(text) {
    try {
        let inv = Buffer.from(iv, 'hex');
        let encryptedText = Buffer.from(text, 'hex');

        let decipher = crypto.createDecipheriv(algorithm, Buffer.from(key), inv);

        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString();
    }
    catch (e) {
        return false;
    }
}


module.exports = { encrypt, decrypt }

