const { ExecuteAPIRoute } = require("./ExecuteAPIRoute");

async function GenerateAccountToken(){
  return new Promise(async (resolve,reject)=>{
    
    const data = await ExecuteAPIRoute('BRC1892301',{
      method: 'GET', route: 'UserProfile',auth: true
    });
    resolve(data)
  })
}


module.exports = {GenerateAccountToken};
