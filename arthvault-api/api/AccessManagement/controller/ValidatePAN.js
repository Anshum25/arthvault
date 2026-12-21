const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection");

async function ValidatePAN(mobile,pan){
  return new Promise((resolve,reject)=>{
    const sql = `SELECT * FROM swiftfolios_accounts WHERE mobile=${sqlEsc(mobile)} AND pan LIKE ${sqlEsc("%" + String(pan) + "%")}`;
    conn.query(sql,(err,result)=>{
      if(!err && result.length > 0){
        resolve({
          error: false
        });
      }
      else{
        resolve({
          error: true
        });
      }
    });
  });
}

module.exports = ValidatePAN;
