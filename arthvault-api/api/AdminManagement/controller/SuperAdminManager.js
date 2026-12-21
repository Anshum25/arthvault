const { GetSuperAdminData } = require("../services/GetSuperAdminData");

const GetAdminDataController = async (req, res, next) => {
    const { account_code } = req;
    try {
        const data = await GetSuperAdminData(account_code);
        return res.json({ error: false, message: `Data successufully Get`, data: data[0] });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}


module.exports = { GetAdminDataController };


