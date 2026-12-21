const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require('../../../connection/index');

async function ActivatedPortfolio(req, res, next) {
    const {pannumber} = req.query;
    let sql = `SELECT DISTINCT portfolio_name FROM smallCase_orders WHERE pan=${sqlEsc(pannumber)}`;
    let results = await new Promise((resolve,reject) => {
        conn.query(sql, (err,result) => {
            if(err) console.log(err)
            resolve(result)
        })
    })

    const activated_pName = results.map(el=>el.portfolio_name);
    res.send(activated_pName);
}


module.exports = {ActivatedPortfolio}
