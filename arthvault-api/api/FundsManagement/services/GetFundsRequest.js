const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

async function GetFundsRequest(request_id){
  if(!request_id || !/^\d+$/.test(String(request_id))){
    return {
      error: true
    }
  }

  return new Promise(async (resolve,reject)=>{
    const sql_query = `SELECT * FROM frontend_payinout WHERE request_id=${sqlEsc(request_id)} AND status='pending'`;

    try{
      const data = await ExecuteQuery(sql_query);

      if(!data || !Array.isArray(data) || data.length === 0){
        resolve({
          error: true,
        });
      }
      else{
        resolve({
          error: false,
          data: data[0]
        });
      }
      
    }
    catch(error){
      resolve({
        error: true
      })
    }
  });

}

module.exports = GetFundsRequest;
