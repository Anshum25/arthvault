const {
  ExecuteAPIRoute,
} = require("../../ClientInfo/TradingAPI/ExecuteAPIRoute");

async function GetFunds(account_code) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = await ExecuteAPIRoute( account_code, {
          method: "GET",
          route: "FundsView",
          auth: true,
          body: {},
          params: {},
        }, true
      );

      if (!data || data.Status === "Fail") {
        resolve({ error: true, funds: [] });
        return;
      }

      const { Response } = data;
      const { FundsView = false } = Response;

      resolve({ error: false, funds: FundsView });

    } catch (error) {
      console.log(error)
      resolve({ error: true, funds: [] });
    }
  });
}

module.exports = GetFunds;

