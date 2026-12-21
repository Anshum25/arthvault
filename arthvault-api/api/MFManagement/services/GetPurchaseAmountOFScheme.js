const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

const ONE_CRORE = 50000000;

const GetPurchaseAmountOfScheme = async (ISIN) => {
  const query = `
    SELECT SCHEME_CODE, SCHEME_NAME, PURCHASE_ALLOWED, NEW_PURCHASE_MIN_AMOUNT, 
           ADDITIONAL_PURCHASE_MAX_AMOUNT, ADDITIONAL_PURCHASE_MIN_AMOUNT,
           PURCHASE_AMOUNT_MULTIPLIER
    FROM mf_master_product 
    WHERE ISIN = ?
  `;

  const schemes = await ExecuteQuery(query, [ISIN]);

  if (!schemes || schemes.length === 0) {
    console.log("No scheme found for ISIN:", ISIN);
    return null;
  }

  const l1Scheme = schemes.find(s => s.SCHEME_CODE.includes("L1"));
  const normalScheme = schemes.find(s => !s.SCHEME_CODE.includes("L1")) || schemes[0];

  // Helper function to truncate to 1 Crore
  const truncateAmount = (amount) => Math.min(Number(amount || 0), ONE_CRORE);

  const result = {
    isin: ISIN,
    purchase_allowed: normalScheme.PURCHASE_ALLOWED || "N",
    purchase_allowed_l1: l1Scheme?.PURCHASE_ALLOWED || "N",
    multiple: normalScheme.PURCHASE_AMOUNT_MULTIPLIER || 1,
    multiple_l1: l1Scheme?.PURCHASE_AMOUNT_MULTIPLIER || 1,
    scheme_code: normalScheme.SCHEME_CODE,
    scheme_code_l1: l1Scheme?.SCHEME_CODE || "",

    // 🔹 Min purchase amounts
    min_purchase_amount: truncateAmount(normalScheme.NEW_PURCHASE_MIN_AMOUNT),
    min_purchase_amount_l1: truncateAmount(l1Scheme?.NEW_PURCHASE_MIN_AMOUNT),

    // 🔹 Max purchase amounts truncated to 1 Crore
    max_purchase_amount: truncateAmount(normalScheme.ADDITIONAL_PURCHASE_MAX_AMOUNT),
    max_purchase_amount_l1: truncateAmount(l1Scheme?.ADDITIONAL_PURCHASE_MAX_AMOUNT || normalScheme.ADDITIONAL_PURCHASE_MAX_AMOUNT),
  };

  return result;
};

module.exports = { GetPurchaseAmountOfScheme };
