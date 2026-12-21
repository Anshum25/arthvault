const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetRICFromISIN(isin)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM stock_list_master_reuters_screener WHERE ISIN = ${sqlEsc(isin)}`;
        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0)
            {
                resolve({
                    error : false,
                    ric_code : result[0]['ric_code']
                });
            }
            else
            {
                resolve({
                    error : true
                });
            }
        })
    })
}

module.exports = GetRICFromISIN;
