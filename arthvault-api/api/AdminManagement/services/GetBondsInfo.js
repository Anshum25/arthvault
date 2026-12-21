const { GetBondsDetail } = require("../../BondsManagement/services/GetBondsDetail");

const GetBondsInfo = async (isin) => {
    try {
        const data = await GetBondsDetail(isin);
        return data;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetBondsInfo };

