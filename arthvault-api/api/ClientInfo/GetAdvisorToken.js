const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetAdvisorToken(pan) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM frontend_token WHERE pan=${sqlEsc(pan)}`;

        conn.query(sql, (err, result) => {
            if (!err && result.length > 0) {
                const userecord = result[0];
                resolve({
                    error: false,
                    advisor_pan: userecord['advisor_pan']
                })
            }
            else {
                resolve({
                    error: true
                })
            }
        });

    })
}

module.exports = GetAdvisorToken;

