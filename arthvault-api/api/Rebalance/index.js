const {
  ApplySmallcaseConfig,
  UnApplySmallcaseOrder,
} = require("./controller/ApplySmallcaseConfig");
const { FetchStrategyStock } = require("./controller/FetchStrategyStock");
const { FindMinCash } = require("./controller/FindMinCash");
const { ActivatedPortfolio } = require("./controller/Activated");
const GetSmallCaseCustomers = require("./controller/GetSmallCaseCustomers");
const { BulkRebalance, SingleRebalance } = require("./controller/RebalanceAlgorithm");
const UserAuth = require("../Auth/UserAuth");

const Rebalance = require("express").Router();

Rebalance.post("/smallcase/portfolio", FetchStrategyStock);
Rebalance.post("/smallcase/bulkportfolio", UserAuth, BulkRebalance);
Rebalance.post("/smallcase/singleportfolio", UserAuth, SingleRebalance);
Rebalance.get("/smallcase/min_cash", FindMinCash);
Rebalance.post("/smallcase/apply_config", ApplySmallcaseConfig);
Rebalance.get("/smallcase/unapply", UnApplySmallcaseOrder);
Rebalance.get("/smallcase/activated_portfolio", ActivatedPortfolio);
Rebalance.get("/smallcase/customers", UserAuth, GetSmallCaseCustomers);

exports.Rebalance = Rebalance;

