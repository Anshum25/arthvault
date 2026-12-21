const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

async function GetAccount(account_code){
  try{
    const sql_query = `SELECT * FROM swiftfolios_dealer_accounts WHERE account_code=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql_query);
    if(data && data.length >0){
      return data[0];
    }
    return false;
  }
  catch(error){
    return false;
  }
}

module.exports = GetAccount;
