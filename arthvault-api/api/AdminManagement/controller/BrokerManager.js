const { GetBondsBrokerData } = require("../services/GetBondsBrokerData");
const { GetBroker } = require("../services/GetBroker");
const { UpdateBondsBrokerData } = require("../services/UpdateBondsBrokerData");
const { UpdateBroker } = require("../services/UpdateBroker");

const GetBrokerController = async (req, res, next) => {
    try {
        const data = await GetBroker();
        return res.json({ error: false, message: `Data successufully Get`, data: data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}

const UpdateBrokerController = async (req, res, next) => {
    try {
        const newData = req.body;
        await UpdateBroker(newData);

        return res.json({ error: false, message: `Data successfully updated` });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
};


const GetBondsBroker = async (req,res,next) => {
    try {
        const data = await GetBondsBrokerData();
        return res.json({ error: false, message: `Data successufully Get`, data: data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}

const UpdateBondsBroker = async (req,res,next) => {
    try {
        const data = req.body;
        await UpdateBondsBrokerData(data);
        return res.json({ error: false, message: `Data successfully updated` });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}


module.exports = { GetBrokerController, UpdateBrokerController,GetBondsBroker,UpdateBondsBroker};


