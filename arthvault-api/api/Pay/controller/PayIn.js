const brand = require("../../../config/brand");
const moment = require('moment');
const { conn } = require('../../../connection/index');
const { SendWhatsApp } = require('./SendWhatsapp');

async function Payin(req, res, next) {
    const {pannumber, clientid, accountno, amount, utr} = req.body;
    const date = moment().format('YYYY-MM-DD HH:mm:ss')

    const sql = 'INSERT INTO frontend_payinout (input_timestamp,pan,client_id,request_type,account_number,amount,UTR_number,status) VALUES (?,?,?,?,?,?,?,?)';
    const params = [date, pannumber, clientid, 'payin', accountno, amount, utr, 'Pending'];

    const saved = await new Promise((resolve) => {
        conn.query(sql, params, (err) => {
            if (err) console.error('pay/payin insert failed:', err.message);
            resolve(!err);
        })
    })
    if (!saved) return res.send({success: false});

    const mobile = brand.OPS_WHATSAPP_NUMBER
    const message = `PAYIN Requested \n\n`+
        `Date: ${date} \n`+
        `Pan: ${pannumber} \n`+
        `Clientid: ${clientid} \n`+
        `Type: payin \n`+
        `Account No: ${accountno} \n`+
        `Amount: ${amount} \n`+
        `UTR: ${utr}`

    SendWhatsApp(mobile, message)

    res.send({success: true})
}

module.exports = {Payin}
