const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const moment = require("moment");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const GetSwiftAccount = require("../../ClientInfo/GetSwiftAccount");
const SendEmail = require("../../Common/SendEmail");
const { OrderApproveEmail } = require("../../Templates/EmailTemplates/OrderApproveEmail");
const { TitleCase } = require("../../../exports/Utils");

async function ConfirmOrder(account_code, super_user_code, order_id,customer_ip) {
  const orders = await GetOrders(account_code, order_id);
  if (!orders) {
    return {
      error: true,
    };
  }

  const promises = orders.map(async (order)=>{
    await UpdateTrade(account_code,order_id,order['tradeOrderID'])
  });

  await Promise.all(promises);

  // send notification to super user and store confirmation config

  const timestamp = moment(Date.now()).format("YYYY-MM-DD HH:mm:ss");

  await SaveConfirmationConfig(account_code,order_id,timestamp,customer_ip);
  await SendApprovalEmail(super_user_code,account_code,order_id, moment(timestamp).add(330,"minutes").format('DD-MM-YYYY HH:mm:ss'), customer_ip,orders);

}

async function GetOrders(account_code, order_id) {
  return new Promise(async (resolve, reject) => {
    const sql = `SELECT * FROM order_book WHERE userOrderID=${sqlEsc(order_id)} AND accountCode=${sqlEsc(account_code)} AND Status='Approval Pending'`;
    const data = await ExecuteQuery(sql);
    if (data) {
      resolve(data);
    } else {
      resolve(false);
    }
  });
}

async function UpdateTrade(account_code, order_id, trade_id) {
  return new Promise(async (resolve, reject) => {
    const sql = `UPDATE order_book SET Status='Execute Pending' WHERE userOrderID=${sqlEsc(order_id)} AND accountCode=${sqlEsc(account_code)} AND tradeOrderID=${sqlEsc(trade_id)} AND Status='Approval Pending'`;
    const data = await ExecuteQuery(sql);

    if (data) {
      resolve(data);
    } else {
      resolve(false);
    }
  });
}

async function SaveConfirmationConfig(account_code,order_id,timestamp,customer_ip){
  return new Promise(async (resolve, reject) => {

    const sql = `UPDATE order_confirmation_config SET confirmation_time=${sqlEsc(timestamp)}, customer_ip=${sqlEsc(customer_ip)} WHERE order_id=${sqlEsc(order_id)} AND account_code=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql);
    if (data) {
      resolve(data);
    } else {
      resolve(false);
    }
  });
}

async function SendApprovalEmail(super_user_code,account_code, order_id,timestamp,customer_ip, orders) {

  const {error,data: account_data} = await GetSwiftAccount(super_user_code);

  if(error){
    return;
  }

  const {error:customer_error,data:customer_data} = await GetSwiftAccount(account_code);

  if(customer_error) return;

  await SendEmail(
    [customer_data.email],
    `${brand.BRAND_NAME}: Trades Approved`,
    "",
    OrderApproveEmail(TitleCase(customer_data.name), order_id,timestamp,customer_ip, orders),
    [],
    [...brand.INTERNAL_BCC, ...brand.BROKER_COMPLIANCE_EMAILS]
  );

  return true;
}
