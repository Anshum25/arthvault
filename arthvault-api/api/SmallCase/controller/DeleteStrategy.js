const sqlEsc = require("../../../exports/SqlEscape");
const {conn} = require('../../../connection/index');

async function DeleteStrategy(account_code,smallcase_id){
  const details_deleted = await DeleteDetails(account_code,smallcase_id);
  if(!details_deleted){
    return {
      error: true
    }
  }

  const portfolio_deleted = await DeletePortfolio(account_code,smallcase_id);

  if(!portfolio_deleted){
    return {
      error: true
    }
  }

  return {
    error: false
  }

}

async function DeleteDetails(account_code,smallcase_id){
  return new Promise((resolve,reject)=>{
    const sql = `DELETE FROM smallCase_portfolios_details WHERE smallcase_id=${sqlEsc(smallcase_id)} AND account_code=${sqlEsc(account_code)}`;
    conn.query(sql,(err,result)=>{
      if(!err){
        resolve(true);
      }
      else{
        resolve(false);
      }
    });
  });
}

async function DeletePortfolio(account_code,smallcase_id){
  return new Promise((resolve,reject)=>{
    const sql = `DELETE FROM smallCase_portfolios WHERE smallcase_id=${sqlEsc(smallcase_id)}`;
    conn.query(sql,(err,result)=>{
      if(!err){
        resolve(true);
      }
      else{
        resolve(false);
      }
    });
  });
}

module.exports = DeleteStrategy;
