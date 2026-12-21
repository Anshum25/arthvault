const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { UpdateCustomerData } = require("./UpdateCustomerData");

const ActivateEquityVertical = async (data) => {
  try {
    const query = `SELECT * FROM swiftfolios_vertical_activation WHERE account_code = ? AND vertical = ?`;
    const queryParams = [data.account_code, "equity"];

    const result = await ExecuteQuery(query, queryParams);

    const record = result?.[0];

    if (!record) return;

    if (record?.status == "pending") {
      await UpdateCustomerData({
        account_code: data.account_code,
        name: data.name,
        email: data.email,
        vertical: "equity",
        status: "active",
      });
    }

    return record;
  } catch (error) {
    throw error;
  }
};

module.exports = { ActivateEquityVertical };

