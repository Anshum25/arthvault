const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require('../../connection/index');

async function GetBrokerDetails(broker){
  return new Promise((resolve,reject)=>{
    const sql = `SELECT * FROM broker_contact WHERE broker=${sqlEsc(broker)} AND type='BROKER'`;
    conn.query(sql,(err,result)=>{
      if(err || result.length == 0){
        resolve(false);
      }
      else{
        const row = JSON.parse(JSON.stringify(result));
        resolve(row[0]);
      }
    });
  });
}

module.exports = {GetBrokerDetails};
