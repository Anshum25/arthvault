const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetStockQunatity(account_code, isin)
{
    
    return new Promise((resolve,reject)=>{

        let query = `SELECT SUM(IF(Side = 'Buy',Quantity,-1 * Quantity)) AS quantity FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND isin=${sqlEsc(isin)} AND Status='Complete'`;
        
        conn.query(query,(err,result)=>{
            if(!err && result.length > 0)
            {
                const row = result[0];
                resolve({
                    error : false,
                    quantity : row['quantity'] == null ? 0 : row['quantity']
                })
            }
            else
            {
                console.log(err)
                reject({
                    error : true
                })
            }
        })
    });
}

module.exports = GetStockQunatity;
