const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function OnboardClient(req,res)
{
    const pannumber = req.params.pannumber;
    if(await clientExists(pannumber))
    {
        if(!await isBoarded(pannumber))
        {
            if(await boardClient(pannumber))
            {
                res.json({
                    error : false,
                    message : `Client ${pannumber} added successfully!`
                })
            }
            else
            {
                res.json({
                    error : false,
                    message : `Client ${pannumber} can not be added successfully!`
                })
            }
        }
        else
        {
            res.json({
                error : false,
                message : `Client ${pannumber} already added!`
            })
        }
    }
    else
    {
        res.json({
            error : true,
            message : `Client ${pannumber} Does not exists in the database`
        });
    }

    
}
/* [missing line] */
async function clientExists(pan)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM user_accounts WHERE pan=${sqlEsc(pan)}`;

        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0)
            {
                resolve(true)
            }
            else
            {
                resolve(false)
            }
        })
    })
}
/* [missing line] */
async function isBoarded(pan)
{
    return new Promise((resolve,reject)=>{
        const sql = `SELECT * FROM frontend_user_indices WHERE pan=${sqlEsc(pan)}`;

        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0)
            {
                resolve(true)
            }
            else
            {
                resolve(false)
            }
        })
    })
}
/* [missing line] */
async function boardClient(pan)
{
    return new Promise((resolve,reject)=>{

        const indices = ['NIFTY_50','SENSEX','NIFTY_FMCG','NIFTY_100','BSE-MIDCAP'];
        let indicesql = '';

        indices.forEach((ind,index)=>{
            indicesql = indicesql + `(${sqlEsc(pan)},${sqlEsc(ind)},${sqlEsc(index+1)})`;
            if(index !== indices.length - 1)
            {
                indicesql+=',';
            }
        });


        const sql = 'INSERT INTO frontend_user_indices (pan,`index`,orderno) VALUES '+indicesql;
        conn.query(sql,(err,result)=>{
            if(!err)
            {
                resolve(true)
            }
            else
            {
                console.log(err)
                resolve(false)
            }
        })
    })
}

module.exports = OnboardClient;
