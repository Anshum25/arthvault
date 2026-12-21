const { AdvancedTitleCase } = require("../../../exports/Utils");
const SendEmail = require("../../Common/SendEmail");
const { VerticalActivation } = require("../../Templates/EmailTemplates/VerticalActivation");
const { GetCustomerActivationData } = require("../services/GetCustomerActivationData");
const { UpdateCustomerData } = require("../services/UpdateCustomerData");


const GetCustomerActivationController = async (req, res, next) => {
    try {
        const data = await GetCustomerActivationData();

        const updatedData = data.map(item => ({ ...item, old_status: item.status }));

        return res.json({ error: false, message: `Data successfully retrieved`, data: updatedData });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}



const UpdateCustomerActivationController = async (req, res, next) => {
    try {
        const data = req.body;

        await UpdateCustomerData(data);
        
        return res.json({ error: false, message: "Customer data updated successfully." });
    } catch (error) {
        return res.status(500).json({ error: true, message: "Failed to update user data." });
    }
};




module.exports = { GetCustomerActivationController, UpdateCustomerActivationController };


