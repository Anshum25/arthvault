const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

async function FundsHistory(account_code,role){
  return new Promise(async (resolve,reject)=>{
    let sql_query = '';
    if(role === 'CUSTOMER'){
      sql_query = `SELECT T2.name,T1.* FROM frontend_payinout AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.account_code = T2.account_code WHERE T1.account_code=${sqlEsc(account_code)}`;
    }
    else{
      sql_query = `SELECT T2.name,T1.* FROM frontend_payinout AS T1
      INNER JOIN swiftfolios_accounts AS T2 ON T1.account_code = T2.account_code AND T2.super_user_code = ${sqlEsc(account_code)}`;
    }

    try{
      const data = await ExecuteQuery(sql_query);
      resolve({
        error: false,
        data: data
      });
    }
    catch(error){
      resolve({
        error: true
      })
    }

  });
}

module.exports = FundsHistory;
