const { notRecovered } = require("../../../exports/NotRecovered");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
/* [9 lines missing here: probably other imports used by the lost SignupValidation body] */

async function SignupValidation(type, value) { notRecovered("SignupValidation"); }
/* [65 lines missing here: rest of SignupValidation and possibly other lost code] */

async function CustomerValidation(identifier, idColumnName) {
  return new Promise(async (resolve, reject) => {
    const query = `SELECT * FROM user_accounts WHERE ${idColumnName} = ?`;
    const params = [identifier];
    try {
      const data = await ExecuteQuery(query, params);
      if (data.length === 0) {
        resolve(true);
      } else {
        resolve(false);
      }
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = SignupValidation;
