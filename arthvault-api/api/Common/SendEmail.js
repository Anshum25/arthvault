const brand = require("../../config/brand");
const nodemailer = require("nodemailer");

const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM } = process.env;

async function SendEmail(to_array, subject = "", text = "", html = "", cc_array = [], bcc_array = [],) {
    function normalizeEmails(emails) {
        if (!emails) return undefined;
        if (Array.isArray(emails)) {
          return emails.map(e => e.toLowerCase()).join(",");
        }
        return emails.toLowerCase();
      }
      
    
    return new Promise((resolve, reject) => {
        let transporter = nodemailer.createTransport({
            host: EMAIL_HOST,
            port: EMAIL_PORT,
            secure: true,
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASSWORD,
            },
        });

        const config = {
            from: {
                name: brand.BRAND_NAME,
                address: EMAIL_FROM
            },
            to: normalizeEmails(to_array),
            cc: normalizeEmails(cc_array),
            bcc: normalizeEmails(bcc_array),
            subject: subject,
            text: text,
            html: html,
        }

        // send mail with defined transport object
        transporter.sendMail(config, (error, info) => {
            if (error) {
                console.log(error);
                resolve(false);
            } else {
                console.log('Email sent: ' + info.response);
                resolve(true);
            }
        });
    })
}

module.exports = SendEmail;
