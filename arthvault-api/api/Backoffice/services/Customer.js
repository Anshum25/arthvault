const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { TitleCase } = require("../../../exports/Utils");
const { encrypt } = require("../../Common/Crypt");

async function GetCustomers() {
  const sql_query = `SELECT T3.*,T6.* FROM (SELECT T1.pan,T1.email,T1.account_code,T1.mobile,T1.name,T1.user_role 
  FROM swiftfolios_accounts AS T1 
  INNER JOIN customer_kyc AS T2 
  ON T1.account_code=T2.account_code 
  WHERE T2.status='Active') AS T3
  INNER JOIN (
  SELECT T4.scheme_id,T4.scheme_customer,T5.scheme_owner,T5.scheme_name 
  FROM customer_scheme_portfolios AS T4 
  INNER JOIN scheme_portfolios AS T5 ON T4.scheme_id = T5.scheme_id
  ) AS T6 ON T3.account_code = T6.scheme_customer`;

  try {
    const data = await ExecuteQuery(sql_query);
    let customers = JSON.parse(JSON.stringify(data));
    customers = customers.map((customer) => {
      return {
        ...customer,
        name: TitleCase(customer.name),
        customer_token: encrypt(customer.account_code),
      };
    });
    return {
      error: false,
      customers: customers,
    };
  } catch (error) {
    console.log(error);
    return {
      error: true,
    };
  }
}

module.exports = { GetCustomers };

