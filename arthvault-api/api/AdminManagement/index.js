const AdminManagement = require("express").Router();
const AdminAuth = require("../Auth/AdminAuth");
const GenerateID = require("../Common/GenerateID");
const {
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
} = require("./controller/AccountManager");
const {
  GetBrokerController,
  UpdateBrokerController,
  GetBondsBroker,
  UpdateBondsBroker,
} = require("./controller/BrokerManager");
const {
  GetCustomerActivationController,
  UpdateCustomerActivationController,
} = require("./controller/CustomerActivation");
const {
  GetStockController,
  GetIndustryController,
  StockController,
  StockDeleteController,
  StockFileUploadController,
} = require("./controller/StockManager");
const {
  GetSuperUserController,
  GetBrokerRolesController,
  UpdateSuperUserController,
  ValidateDataController,
  AddSuperUserController,
} = require("./controller/SuperUserManager");
const AddSuperUser = require("./controller/AddSuperUser");
const GetSuperUser = require("./controller/GetSuperUser");
const multer = require("multer");
const path = require("path");
const { GetAdminDataController } = require("./controller/SuperAdminManager");
const { GetStatsController } = require("./controller/DashboardStats");

const {
  OrdersManagementMF,
  CancelOrdersManagementMF,
  UpdateOrdersManagementMF,
  FundsInfoController,
  InsertRecordController,
  UserPortfolioInfoController,
} = require("./controller/OrdersManagementMF");

const {
  SearchMFController,
} = require("../MFManagement/controller/MFManagement");

const { SearchUserController } = require("./controller/SearchUserController");


const {
  GetDealerController,
  DealerController,
} = require("./controller/DealerManager");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../Uploads/"));
  },
  filename: function (req, file, cb) {
    // const filename = `${GenerateID(13)}.png`;
    // cb(null, `${filename}`);
    console.log("file", file);
    if (!file.fieldname) {
      // req.body[file.fieldname] = file;
      cb(null);
    }
    const filename = GenerateID(13) + file.originalname.match(/\..*$/)[0];
    req.body[file.fieldname] = filename;
    cb(null, filename);
  },
});

const multiple_upload = multer({ storage }).any();

AdminManagement.get("/admin/getsuser", AdminAuth, GetSuperUser);
AdminManagement.post("/admin/addsuser", AdminAuth, AddSuperUser);

AdminManagement.get(
  "/admin/account/users",
  AdminAuth,
  GetAllUserDataController
);
AdminManagement.get("/admin/account/user", AdminAuth, GetUserDataController);
AdminManagement.post(
  "/admin/account/create",
  AdminAuth,
  multiple_upload,
  CreateAccountController
);

AdminManagement.post(
  "/admin/account/onboard",
  AdminAuth,
  OnboardCustomerController
);

AdminManagement.post(
  "/admin/account/assign-superuser",
  AdminAuth,
  AssignSuperuserController
);

AdminManagement.post(
  "/admin/account/vertical-activation-request",
  AdminAuth,
  VerticalActivationController
);

AdminManagement.get("/admin/account/superuser", AdminAuth, SuperUserController);
AdminManagement.get("/admin/account/broker", AdminAuth, BrokerController);
AdminManagement.get(
  "/admin/account/validate",
  AdminAuth,
  ValidateEmailController
);
AdminManagement.get("/admin/account/schema", AdminAuth, GetSchemaController);

AdminManagement.get("/admin/broker/get", AdminAuth, GetBrokerController);
AdminManagement.get(
  "/admin/broker/get-bonds-broker",
  AdminAuth,
  GetBondsBroker
);
AdminManagement.post(
  "/admin/broker/bonds-broker/update",
  AdminAuth,
  UpdateBondsBroker
);
AdminManagement.post("/admin/broker/update", AdminAuth, UpdateBrokerController);

AdminManagement.get(
  "/admin/customer-activation/get",
  AdminAuth,
  GetCustomerActivationController
);
AdminManagement.post(
  "/admin/customer-activation/update",
  AdminAuth,
  UpdateCustomerActivationController
);

AdminManagement.get("/admin/stock/", AdminAuth, GetStockController);
AdminManagement.get("/admin/stock/industry", AdminAuth, GetIndustryController);
AdminManagement.post("/admin/stock/insert", AdminAuth, StockController);
AdminManagement.delete("/admin/stock/delete", AdminAuth, StockDeleteController);
AdminManagement.post(
  "/admin/stock/upload",
  AdminAuth,
  multiple_upload,
  StockFileUploadController
);

AdminManagement.get("/admin/superuser/get", AdminAuth, GetSuperUserController);
AdminManagement.get(
  "/admin/superuser/brokerroles",
  AdminAuth,
  GetBrokerRolesController
);
AdminManagement.post(
  "/admin/superuser/update",
  AdminAuth,
  UpdateSuperUserController
);
AdminManagement.post(
  "/admin/superuser/validate",
  AdminAuth,
  ValidateDataController
);
AdminManagement.post(
  "/admin/superuser/insert",
  AdminAuth,
  AddSuperUserController
);

AdminManagement.get("/admin/superadmin", AdminAuth, GetAdminDataController);
AdminManagement.get("/admin/dashboard-data", AdminAuth, GetStatsController);

AdminManagement.get("/admin/customer-id", GetCustomerIdController);

AdminManagement.get("/admin/dealer/get", AdminAuth, GetDealerController);
AdminManagement.post("/admin/dealer", AdminAuth, DealerController);

/* mf & bonds management */
AdminManagement.get(
  "/admin/orders-management/mf/getinfo",
  AdminAuth,
  OrdersManagementMF
);
AdminManagement.post(
  "/admin/orders-management/mf/cancel",
  AdminAuth,
  CancelOrdersManagementMF
);
AdminManagement.put(
  "/admin/orders-management/mf/update",
  AdminAuth,
  UpdateOrdersManagementMF
);
AdminManagement.get(
  "/admin/orders-management/mf/search/:query",
  AdminAuth,
  SearchMFController
);
AdminManagement.get(
  "/admin/orders-management/mf/search-user/:query",
  AdminAuth,
  SearchUserController
);
AdminManagement.get(
  "/admin/orders-management/mf/funds-info",
  AdminAuth,
  FundsInfoController
);
AdminManagement.post(
  "/admin/orders-management/mf/insert-record",
  AdminAuth,
  InsertRecordController
);
AdminManagement.get(
  "/admin/orders-management/mf/user-portfolio-info",
  AdminAuth,
  UserPortfolioInfoController
);


exports.AdminManagement = AdminManagement;
