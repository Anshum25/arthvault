const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetUserPortfolio(account_code, intermediary = '')
{
    return new Promise((resolve,reject)=>{
        const query = `SELECT DISTINCT portfolioName AS portfolio from order_book WHERE accountCode=${sqlEsc(account_code)} AND intermediaryCode LIKE ${sqlEsc("%" + String(intermediary) + "%")}`;
            
        conn.query(query,(err,result)=>{
            if (!err)
            {
                const portfoliolist = [];
                result.forEach(row => {
                    portfoliolist.push(row['portfolio'])
                });
                resolve({
                    error : false,
                    portfolio : portfoliolist
                })
            }
            else
            {
                reject({
                    error : true
                })
            }
        })
    });
}

module.exports = GetUserPortfolio;

