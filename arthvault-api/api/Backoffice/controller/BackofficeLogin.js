const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const { notRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
const SendEmailOTP = require("../../AccessManagement/controller/SendEmailOTP");
const ValidateOTP = require("../../AccessManagement/controller/ValidateOTP");

async function CheckAccount(mobile) {
  return new Promise((resolve, reject) => {
    conn.query(
      `SELECT * FROM backoffice_otp WHERE mobile=${sqlEsc(mobile)}`,
      (err, result) => {
        if (!err && result.length > 0) {
          resolve(true);
        } else {
          resolve(false);
        }
      }
    );
  });
}
/* [missing line] */
async function sendOTPMobile(req, res) {
  let mobile = req.params.mobile;

  const check = await CheckAccount(mobile);

  // console.log(check);

  if (check) {
    sendMobile(mobile)
      .then(() => {
        // console.log('success')
        res.json({
          status: "success",
        });
      })
      .catch((err) => {
        console.log(err);
        res.json({
          status: "error",
        });
      });
  } else {
    res.json({
      status: "mobileerror",
    });
  }
}
/* [missing line] */
async function SendOTPEmail(req, res) {
  let email = req.body.email;
  const data = await SendEmailOTP(email,'DEALER','true');
  res.json(data);
}
/* [missing line] */
async function ValidateOTPEmail(req, res) {
  const { email, otp } = req.body;
  const data = await ValidateOTP(email,otp,'DEALER');
  res.json(data);
}
/* [missing line] */
async function resendOTP(req, res) {
  const { ismobile, identifier } = req.params;
  console.log(ismobile, identifier);
  if (ismobile == "true") {
    console.log("mobile");
    sendMobile(identifier)
      .then(() => {
        res.json({
          status: "success",
        });
      })
      .catch((err) => {
        res.json({
          status: "error",
        });
      });
  } else {
    console.log(identifier);
    SendEmailOTP(identifier)
      .then(() => {
        res.json({
          status: "success",
        });
      })
      .catch((err) => {
        res.json({
          status: "error",
        });
      });
  }
}
/* [missing line] */
async function saveOTPMobile(mobile, otp) {
  return await conn.query(
    `UPDATE backoffice_otp SET otp=${sqlEsc(otp)} WHERE mobile=${sqlEsc(mobile)}`,
    (err, response) => {
      if (!err) {
        return true;
      } else {
        return false;
      }
    }
  );
}
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   The import that defined `request` was lost; its source (request / request-promise / other HTTP client)
   cannot be determined, and this sends OTPs, so the function is stubbed.
async function sendMobile(mobile) {
  //send otp to mobile
  const otp = Math.floor(100000 + Math.random() * 900000 + 1);
  //save otp into db
  const db = await saveOTPMobile(mobile, otp);
  if (db) {
    // console.log(url)
    const url = `https://api.msg91.com/api/sendotp.php?authkey=${process.env.MSG91_AUTH_KEY}&mobile=91${mobile}&message=${encodeURIComponent(`${otp} is your OTP to log into ${brand.BRAND_NAME}. Please do not share this OTP with anyone.`)}&sender=${process.env.MSG91_SENDER_ID}&otp=${otp}&DLT_TE_ID=${process.env.MSG91_DLT_TEMPLATE_ID}`;
    await request(url);
  }
}
*/
async function sendMobile(mobile) { return notRecovered("sendMobile"); }
/* [missing line] */
async function checkLogin(req, res) {
  const { mobile, backtoken } = req.params;
  const data = await validateLogin(mobile, backtoken);
  if (data) {
    res.json({
      error: false,
    });
  } else {
    res.json({
      error: true,
    });
  }
}
/* [missing line] */
async function validateLogin(mobile, backtoken) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM backoffice_otp WHERE mobile=${sqlEsc(mobile)} AND token = ${sqlEsc(backtoken)}`;
    conn.query(sql, (err, result) => {
      if (!err && result.length > 0) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
  });
}

module.exports = { sendOTPMobile, SendOTPEmail, ValidateOTPEmail, resendOTP, checkLogin };
