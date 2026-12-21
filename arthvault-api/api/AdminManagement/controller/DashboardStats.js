const { GetDashboardStats } = require("../services/GetDashboardStats");

const GetStatsController = async (req, res, next) => {
    try {
        const Data = await GetDashboardStats();
        return res.json({ error: false, message: `Data successfully Get`, data: Data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
};


module.exports = { GetStatsController };
