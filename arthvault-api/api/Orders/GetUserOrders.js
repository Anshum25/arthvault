const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetUserOrders(userid)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM order_book WHERE ClientID = ${sqlEsc(userid)}`;
        conn.query(sql,(err,result)=>{
            if(!err)
            {
               resolve({
                   error : false,
                   orders : JSON.parse(JSON.stringify(result))
               }) 
            }
            else
            {
                reject({
                    error : true
                })
            }
        });
    })
}

module.exports = GetUserOrders;
