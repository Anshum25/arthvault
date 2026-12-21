const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

function generateRandomCode(length = 10) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function getUniqueInternalOrderId() {
  let isUnique = false;
  let code = "";
  let attempts = 0;
  const maxAttempts = 1000;

  while (!isUnique && attempts < maxAttempts) {
    attempts++;
    code = generateRandomCode();

    const rows = await ExecuteQuery(
      `
      SELECT 
        (SELECT COUNT(*) FROM mf_orderbook WHERE internal_order_id = ?) AS orderbookCount,
        (SELECT COUNT(*) FROM mf_orderbooksip WHERE internal_order_id = ? OR cease_internal_order_id = ?) AS sipCount
      `,
      [code, code, code]
    );

    if (rows[0].orderbookCount === 0 && rows[0].sipCount === 0) {
      isUnique = true;
    }
  }

  if (!isUnique) {
    throw new Error("Failed to generate unique internal order ID after max attempts");
  }

  return code;
}

module.exports = { getUniqueInternalOrderId };

