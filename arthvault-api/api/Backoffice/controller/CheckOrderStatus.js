const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require('../../../connection/index');

async function CheckOrderStatus(req,res)
{

    const clientid = req.params.clientid;
    const user_order_id = req.params.user_order_id;

    // console.log(clientid,user_order_id)

    const datastatus = await getStatus(clientid,user_order_id);

    if(!datastatus.error)
    {
        res.json({
            error : false,
            data : datastatus.data
        });
    }
    else
    {
        res.json({
            error : true
        })
    }
    
}

async function getStatus(clientid,user_order_id)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM order_book WHERE ClientID = ${sqlEsc(clientid)} AND userOrderID=${sqlEsc(user_order_id)}`;
        conn.query(sql,(err,result)=>{
            if(!err)
            {
                resolve({
                    error : false,
                    data : result
                })
            }
            else
            {
                resolve({
                    error : true
                })
            }
        })
    })
}
module.exports = CheckOrderStatus;
