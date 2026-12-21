const sqlEsc = require("../../exports/SqlEscape");
const brand = require("../../config/brand");
const { conn } = require("../../connection/index");
const moment = require("moment");
const GetAccountDetails = require("./GetAccountDetails");
const SendEmail = require("../Common/SendEmail");
const {
  EquityActivationRequestEmail,
  MutualFundsActivationRequestEmail,
} = require("../Templates/EmailTemplates/VerticalActivationRequest");

async function GetClientActivation(account_code, vertical) {
  return new Promise((resolve, reject) => {
    if (!account_code || vertical === "") {
      resolve({
        error: true,
      });
      return;
    }

    const sql = `SELECT * FROM swiftfolios_vertical_activation WHERE account_code = ${sqlEsc(account_code)} AND vertical = ${sqlEsc(vertical)}`;

    conn.query(sql, (err, result) => {
      if (err) {
        resolve({
          error: true,
        });
      } else if (result.length === 0) {
        resolve({
          error: false,
          status: "pre-activation",
        });
      } else {
        const row = result[0];
        resolve({
          error: false,
          status: row["status"],
        });
      }
    });
  });
}

async function GenerateClientActivation(account_code, vertical) {
  return new Promise(async (resolve, reject) => {
    const { error, status = "" } = await GetClientActivation(
      account_code,
      vertical
    );

    if (error || status != "pre-activation") {
      resolve({
        error: true,
        message: "Vertical activation request already exists"
      });
      return;
    }

    const customer_data = await GetAccountDetails(account_code);
    if (customer_data.error) return;
    const customer = customer_data?.data || {};

    const timestamp = moment().format("YYYY-MM-DD HH:mm:ss");

    const sql = `INSERT INTO swiftfolios_vertical_activation (account_code,vertical,input_timestamp,status) VALUES (${sqlEsc(account_code)},${sqlEsc(vertical)},${sqlEsc(timestamp)},'pending')`;

    conn.query(sql, async (err, result) => {
      if (err) {
        resolve({
          error: true,
        });
      } else {
        await SendVerticalActivationEmail(
          vertical,
          customer?.email,
          customer?.name
        );
        resolve({
          error: false,
        });
      }
    });
  });
}

async function SendVerticalActivationEmail(vertical, email, customer_name) {
  let html = ``;

  if (vertical == "equity") {
    html = EquityActivationRequestEmail(customer_name);
  } else if (vertical == "mutual_funds") {
    html = MutualFundsActivationRequestEmail(customer_name);
  }

  const bcc = brand.INTERNAL_BCC;

  await SendEmail(
    email,
    `${brand.BRAND_NAME} Vertical Activation Request`,
    "",
    html,
    [],
    bcc
  );
}

module.exports = { GetClientActivation, GenerateClientActivation };
