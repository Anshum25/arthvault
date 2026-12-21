const fs = require("fs");
const path = require("path");
const { sendNotRecovered } = require("../../../exports/NotRecovered");
const UploadToAwsBucket = require("../../Common/UploadToAwsBucket");

// The first ~159 lines of this file (all account controllers) were lost in recovery.
// Controller names below are the ones api/AdminManagement/index.js imports; each answers 501 until rebuilt.
async function GetAllUserDataController(req, res) { return sendNotRecovered(res, "GetAllUserDataController"); }
async function GetUserDataController(req, res) { return sendNotRecovered(res, "GetUserDataController"); }
async function CreateAccountController(req, res) { return sendNotRecovered(res, "CreateAccountController"); }
async function SuperUserController(req, res) { return sendNotRecovered(res, "SuperUserController"); }
async function BrokerController(req, res) { return sendNotRecovered(res, "BrokerController"); }
async function ValidateEmailController(req, res) { return sendNotRecovered(res, "ValidateEmailController"); }
async function GetCustomerIdController(req, res) { return sendNotRecovered(res, "GetCustomerIdController"); }
async function GetSchemaController(req, res) { return sendNotRecovered(res, "GetSchemaController"); }
async function OnboardCustomerController(req, res) { return sendNotRecovered(res, "OnboardCustomerController"); }
async function AssignSuperuserController(req, res) { return sendNotRecovered(res, "AssignSuperuserController"); }
async function VerticalActivationController(req, res) { return sendNotRecovered(res, "VerticalActivationController"); }

async function UploadFile(filename) {
  return new Promise(async (resolve, reject) => {
    const file_url = await UploadToAwsBucket(filename);
    fs.unlink(path.join(__dirname + `../../../Uploads/${filename}`), (err) => {
      console.log(err);
    });
    resolve(file_url);
  });
}

module.exports = {
  GetAllUserDataController,
  GetUserDataController,
  CreateAccountController,
  SuperUserController,
  BrokerController,
  ValidateEmailController,
  GetCustomerIdController,
  GetSchemaController,
  OnboardCustomerController,
  AssignSuperuserController,
  VerticalActivationController,
};
