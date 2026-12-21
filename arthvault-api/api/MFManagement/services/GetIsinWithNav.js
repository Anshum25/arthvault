const { GetIsin } = require("./GetIsin");
const { GetNav } = require("./GetNav");

const GetIsinWithNav = async (isin, scheme_code, unique_code) => {
    try {
        const data = await GetIsin(isin, scheme_code, unique_code);

        const navData = await GetNav(isin);

        return { ...data, ...navData };
    }
    catch (error) {
        throw error;
    }
};

module.exports = { GetIsinWithNav };

