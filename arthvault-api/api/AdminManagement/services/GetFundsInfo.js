const {
  GetIsinWithNav,
} = require("../../MFManagement/services/GetIsinWithNav");

const GetFundsInfo = async (isin,scheme_code,unique_code) => {
  try {
    const isinWithNav_data = await GetIsinWithNav(
      isin,
      scheme_code,
      unique_code
    );
    return isinWithNav_data;
  } catch (error) {
    throw error;
  }
};

module.exports = { GetFundsInfo };

