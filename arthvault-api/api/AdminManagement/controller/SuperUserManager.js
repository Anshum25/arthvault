const brand = require("../../../config/brand");
const { TitleCase } = require("../../../exports/Utils");
const SendEmail = require("../../Common/SendEmail");
const { SuperUserActivation } = require("../../Templates/EmailTemplates/SuperUserActivation");
const { GetBrokerRoles } = require("../services/GetBrokerRoles");
const { GetSuperUserData } = require("../services/GetSuperUserData");
const { InsertSuperUserData } = require("../services/InsertSuperUserData");
const { UpdateUserData } = require("../services/UpdateSuperUser");
const { ValidateSuperUserData } = require("../services/ValidateSuperUserData");


const GetSuperUserController = async (req, res, next) => {
    try {
        const data = await GetSuperUserData();
        return res.json({ error: false, message: `Data successufully Get`, data: data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}

const GetBrokerRolesController = async (req, res, next) => {
    try {
        const data = await GetBrokerRoles();
        return res.json({ error: false, message: `Data successufully Get`, data: data });
    } catch (error) {
        return res.status(500).json({ error: true, message: error });
    }
}



const UpdateSuperUserController = async (req, res, next) => {
    try {
        const { superUser, brokers } = req.body;

        await UpdateUserData(superUser, brokers);
        return res.json({ error: false, message: "User data updated successfully." });
    } catch (error) {
        return res.status(500).json({ error: true, message: "Failed to update user data." });
    }
};

const AddSuperUserController = async (req, res, next) => {
    try {
        const formData = req.body;

        await InsertSuperUserData(formData);
        await SendEmail(formData.email, `${brand.BRAND_NAME} Super User Account Activated`, "", SuperUserActivation(formData.email, TitleCase(formData.name.toUpperCase())), [], brand.INTERNAL_BCC);

        return res.json({ error: false, message: "User data inserted successfully." });
    } catch (error) {
        return res.status(500).json({ error: true, message: "Failed to insert user data." });
    }
};


const ValidateDataController = async (req, res, next) => {
    try {
        const { mobile, pan, email } = req.body;
        const exists = await ValidateSuperUserData(mobile, pan, email);
        return res.json({ error: exists ? true : false, message: "Data already exists", type: exists });
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

module.exports = { GetSuperUserController, UpdateSuperUserController, GetBrokerRolesController, ValidateDataController, AddSuperUserController };

