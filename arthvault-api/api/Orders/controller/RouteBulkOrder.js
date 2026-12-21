const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const moment = require("moment");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { TitleCase } = require("../../../exports/Utils");
const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const { encrypt } = require("../../Common/Crypt");
const SendEmail = require("../../Common/SendEmail");
const { OrderConfirmationEmail } = require("../../Templates/EmailTemplates/OrderConfirmationEmail");

/* [missing line] */
/* [missing line] */
async function RouteBulkOrder(data) {
  try {
    const order_promises = data.map(async (d) => {
      const { config, orders } = d;
      const promises = orders.map(async (order, index) => {

        let ordertype = order["type"].toUpperCase();
        let limitprice = ordertype === "LIMIT" ? order["limit"] : 0;

        await UpdateOrder({
          account_code: config["account_code"],
          isin: order["isin"],
          symbol: order["symbol"],
          side: order["side"],
          order_type: ordertype,
          limit_price: limitprice,
          trade_order_id: order["order_id"],
        });
      });

      await Promise.all(promises);

      // send trades confirmation emails
      const { error, data: account_data } = await GetAccountDetails(
        config.account_code
      );
      if (error) {
        return;
      } else {
        await SaveConfirmationConfig(config.account_code, config.order_id);
        await SendConfirmationEmail(account_data, config.order_id, orders);
      }
    });

    await Promise.all(order_promises);

    return {
      error: false,
    };
  } catch (e) {
    return {
      error: true,
    };
  }
}

async function UpdateOrder(order) {
  const {
    account_code,
    isin,
    symbol,
    side,
    order_type,
    limit_price,
    trade_order_id,
  } = order;

  return new Promise(async (resolve, reject) => {
    try {
      const sql = `UPDATE order_book SET orderType=${sqlEsc(order_type)},limitPrice=${sqlEsc(limit_price)},Status='Approval Pending' WHERE accountCode=${sqlEsc(account_code)} AND isin=${sqlEsc(isin)} AND stockCode=${sqlEsc(symbol)} AND Side=${sqlEsc(side)} AND tradeOrderID=${sqlEsc(trade_order_id)} AND Status IN ('Route Pending','Approval Pending')`;

      const data = await ExecuteQuery(sql);

      if (data) {
        resolve({
          error: false,
        });
      } else {
        resolve({
          error: true,
        });
      }
    } catch (err) {
      resolve({
        error: true,
      });
    }
  });
}

async function SaveConfirmationConfig(account_code, user_order_id) {
  return new Promise(async (resolve, reject) => {
    const timestamp = moment(Date.now()).format("YYYY-MM-DD HH:mm:ss");
    const sql = `INSERT INTO order_confirmation_config (order_id, account_code, request_time) VALUES(${sqlEsc(user_order_id)}, ${sqlEsc(account_code)}, ${sqlEsc(timestamp)}) ON DUPLICATE KEY UPDATE    
    request_time=${sqlEsc(timestamp)},confirmation_time='',customer_ip=''`;
    const data = await ExecuteQuery(sql);
    resolve(data);
  });
}

async function SendConfirmationEmail(account_data, user_order_id, orders) {

  const customer_url = `${brand.APP_URL}/customer/trades?id=${encrypt(account_data['account_code'])}`;
  await SendEmail(
    [account_data.email],
    `${brand.BRAND_NAME}: Trades Confirmation`,
    "",
    OrderConfirmationEmail(TitleCase(account_data.name), user_order_id, customer_url, orders),
    [],
    [...brand.INTERNAL_BCC, ...brand.BROKER_COMPLIANCE_EMAILS]
  );
  return true;
}

module.exports = RouteBulkOrder;
