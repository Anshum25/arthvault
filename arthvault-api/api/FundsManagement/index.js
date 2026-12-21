const FundsManagement = require("express").Router();
const UserAuth = require("../Auth/UserAuth");
const ConfirmFundsRequest = require("./services/ConfirmFundsRequest");
const FundsHistory = require("./services/FundsHistory");
const FundsRequest = require("./services/FundsRequest");
const GetFundsRequest = require("./services/GetFundsRequest");
const { RequestIdFromFundsLinkToken } = require("./services/FundsLinkToken");

FundsManagement.get("/funds/history", UserAuth, async (req, res) => {
  const account_code = req.account_code;
  const user_role_type = req.user_role_type;
  const data = await FundsHistory(account_code, user_role_type);
  res.json(data);
});

FundsManagement.post("/funds/request", UserAuth, async (req, res) => {
  const { account_code, type, broker, amount, utr_number='' } = req.body;
  const data = await FundsRequest(account_code,type,broker,amount,utr_number);
  res.json(data);
});

// The broker opens these from an emailed link. The link carries a signed token
// (services/FundsLinkToken.js), never the raw sequential request_id.
FundsManagement.get("/funds/request",async (req,res)=>{
  const request_id = RequestIdFromFundsLinkToken(req.query.token);
  if (!request_id) return res.status(401).json({ error: true, message: "Invalid or expired link" });
  const data = await GetFundsRequest(request_id);
  res.json(data);
});

FundsManagement.put("/funds/request", async (req,res)=>{
  const request_id = RequestIdFromFundsLinkToken((req.body || {}).token);
  if (!request_id) return res.status(401).json({ error: true, message: "Invalid or expired link" });
  const data = await ConfirmFundsRequest(request_id);
  res.json(data);
});

exports.FundsManagement = FundsManagement;

