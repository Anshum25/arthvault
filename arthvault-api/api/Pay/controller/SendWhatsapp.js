const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM } = process.env;

// Created on first use so the API still starts when Twilio isn't configured.
let client = null;
function getClient() {
    if (!client && TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
        client = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    }
    return client;
}

async function SendWhatsApp(mobile, message) {
    return new Promise(async (resolve, reject) => {
        const twilio = getClient();
        if (!twilio || !TWILIO_WHATSAPP_FROM || !mobile) {
            console.log('SendWhatsApp skipped: TWILIO_* or recipient number not configured');
            return resolve({ error: true });
        }
        twilio.messages
            .create({
                from: `whatsapp:${TWILIO_WHATSAPP_FROM}`,
                body: message,
                to: `whatsapp:+91${mobile}`
            })
            .then(async (res) => {
                // console.log(res)
                resolve({
                    error: false
                });
            }).catch(error => {
                console.log(error);
                resolve({
                    error: true
                })
            });
    })
}

module.exports = {SendWhatsApp}
