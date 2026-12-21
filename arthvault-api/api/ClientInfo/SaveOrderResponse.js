const sqlEsc = require("../../exports/SqlEscape");
// for bulk orders

const { conn } = require('../../connection/index');

async function SaveOrderResponse(omsid,userorderid,clientid,stockcode)
{
    
    return new Promise((resolve,reject)=>{
        
        const sql = `UPDATE order_book SET omsOrderID = ${sqlEsc(omsid)}, Status = 'Pending' WHERE userOrderID=${sqlEsc(userorderid)} AND stockCode=${sqlEsc(stockcode)} AND ClientID=${sqlEsc(clientid)} AND Status='Approval Pending'`;

        console.log(sql);

        conn.query(sql,(err,result)=>{
            if(!err)
            {
                resolve({
                    error : false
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

module.exports = SaveOrderResponse;
