// Not recovered: original file was lost. Gap-mode stubs; rebuild here.
// Exports match what the importers expect; each Express handler answers 501 until rebuilt.
const { sendNotRecovered } = require("../../../exports/NotRecovered");

async function GetStockController(req, res) { return sendNotRecovered(res, "GetStockController"); }
async function GetIndustryController(req, res) { return sendNotRecovered(res, "GetIndustryController"); }
async function StockController(req, res) { return sendNotRecovered(res, "StockController"); }
async function StockDeleteController(req, res) { return sendNotRecovered(res, "StockDeleteController"); }
async function StockFileUploadController(req, res) { return sendNotRecovered(res, "StockFileUploadController"); }

module.exports = {
  GetStockController,
  GetIndustryController,
  StockController,
  StockDeleteController,
  StockFileUploadController,
};
