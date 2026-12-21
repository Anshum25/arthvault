const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetUserToken(clientid)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT Token FROM frontend_user_credentials WHERE UserID = ${sqlEsc(clientid)}`;

        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0)
            {
                const userecord = result[0];
                resolve({
                    error : false,
                    userrecord : JSON.parse(JSON.stringify(userecord))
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

module.exports = GetUserToken;

