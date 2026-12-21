const brand = require("../../../config/brand");
const moment = require('moment');
const { conn } = require('../../../connection/index');
const { SendWhatsApp } = require('./SendWhatsapp');

async function Payout(req, res, next) {
    const {pannumber, clientid, accountno, amount} = req.body;
    const date = moment().format('YYYY-MM-DD HH:mm:ss')

    const sql = 'INSERT INTO frontend_payinout (input_timestamp,pan,client_id,request_type,account_number,amount,status) VALUES (?,?,?,?,?,?,?)';
    const params = [date, pannumber, clientid, 'payout', accountno, amount, 'Pending'];

    const saved = await new Promise((resolve) => {
        conn.query(sql, params, (err) => {
            if (err) console.error('pay/payout insert failed:', err.message);
            resolve(!err);
        })
    })
    if (!saved) return res.send({success: false});

    const mobile = brand.OPS_WHATSAPP_NUMBER;
    const message = `PAYOUT Requested \n\n`+
        `Date: ${date} \n`+
        `Pan: ${pannumber} \n`+
        `Clientid: ${clientid} \n`+
        `Type: payout \n`+
        `Account No: ${accountno} \n`+
        `Amount: ${amount}`;

    
    SendWhatsApp(mobile, message)

    res.send({success: true})
}

module.exports = {Payout}
