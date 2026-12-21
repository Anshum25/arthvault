const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetRoleInfoFromTitle } = require("../../Common/UserRoles");

// TODO(recovery): value lost. Empty on purpose: the fallback query then matches no account (login is refused).
const USER_ROLES = {};

async function GetAccount(mobile, user) {
  return new Promise(async (resolve, reject) => {
    let sql = "";
    if (user === "SUPERADMIN") {
      const role_info = await GetRoleInfoFromTitle("SUPERADMIN");
      if (!role_info) {
        sql = `SELECT * FROM swiftfolios_accounts WHERE mobile = ${sqlEsc(mobile)} AND user_role = ${sqlEsc(USER_ROLES.SUPERADMIN)}`;
      } else {
        sql = `SELECT * FROM swiftfolios_accounts WHERE mobile = ${sqlEsc(mobile)} AND user_role = ${sqlEsc(role_info["role_code"])}`;
      }
    } else {
      sql = `SELECT * FROM swiftfolios_accounts WHERE mobile = ${sqlEsc(mobile)}`;
    }

    const data = await ExecuteQuery(sql);

    if (!data || !Array.isArray(data) || data.length === 0) {
      resolve(false);
    } else {
      resolve(data[0]);
    }
  });
}

async function GetChoiceAccountDetails(account_code) {
  return new Promise(async (resolve, reject) => {
    const sql = `SELECT * FROM broker_config WHERE account_code=${sqlEsc(account_code)}`;

    const data = await ExecuteQuery(sql);

    if (!data || !Array.isArray(data) || data.length === 0) {
      resolve(false);
    } else {
      resolve(data[0]);
    }
  });
}

async function UpdateToken(account_code,client_id,token){
  return new Promise(async (resolve,reject)=>{
    const sql = `UPDATE broker_config SET client_token=${sqlEsc(token)} WHERE account_code=${sqlEsc(account_code)} AND client_id=${sqlEsc(client_id)}`;

    const data = await ExecuteQuery(sql);
    // console.log('UPDATE RESULT' ,data)

    resolve(true);

    // conn.query(sql,(err,result)=>{
    //   if(err){
    //     resolve(false);
    //   }
    //   else{
    //     resolve(true);
    //   }
    // });
  });
}

async function GetCustomerFromCustomerID(customer_id) {
  return new Promise(async (resolve, reject) => {
    const sql = `SELECT T1.*,T2.* FROM swiftfolios_customer_accounts AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.account_code = T2.account_code AND T1.customer_id = ${sqlEsc(customer_id)} LIMIT 1`;

    const data = await ExecuteQuery(sql);

    if (!data || !Array.isArray(data) || data.length === 0) {
      resolve(false);
    } else {
      resolve(data[0]);
    }
  });
}

module.exports = {
  GetAccount,
  GetChoiceAccountDetails,
  UpdateToken,
  GetCustomerFromCustomerID,
};
