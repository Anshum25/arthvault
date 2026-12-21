const sqlEsc = require("../../../exports/SqlEscape");
const {conn} = require('../../../connection/index');
const moment = require('moment');

async function FetchActivated(req, res, next){
    const {pan} = req.body;
    let sql = `SELECT T1.*,T2.* FROM smallCase_activated AS T1 INNER JOIN smallCase_portfolios_details AS T2 ON T1.smallcase_id = T2.smallcase_id WHERE T1.pan=${sqlEsc(pan)}`;
    let activated = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    })
    res.send(activated);
}

async function ActivateSmallCase(req, res, next){
    let {smallcase_id, pan, owner,pName} = req.body.obj;
    let expiry_date = '2099-12-31'
    let timestamp = moment().format("YYYY-MM-DD HH:mm:ss")
    let sql = `INSERT INTO smallCase_activated (smallcase_id,pan,owner,expiry_date,timestamp,pName) VALUES (${sqlEsc(smallcase_id)},${sqlEsc(pan)},${sqlEsc(owner)},${sqlEsc(expiry_date)},${sqlEsc(timestamp)},${sqlEsc(pName)})`
    let inserts = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
    res.send({ success: true });
}


module.exports = {FetchActivated,ActivateSmallCase}
