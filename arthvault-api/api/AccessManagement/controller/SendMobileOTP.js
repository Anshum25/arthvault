const { GetAccount } = require("./UserInfo");
const { GenerateMobileOTP, SendMobileOTPAPI } = require("./MobileOTP");

/* new code */
async function SendMobileOTP(mobile, role, verify) {
  return new Promise(async (resolve, reject) => {
    if (role === "ONBOARDING") {
      const otp = Math.floor(100000 + Math.random() * 900000 + 1);
      const data = await SendMobileOTPAPI(mobile, "LOCAL", otp);
      resolve(data);
      return;
    }

    const account = await GetAccount(mobile, role);
    // console.log(mobile, role, verify);

    // console.log(account);

    if ((verify === "true" && account) || verify === "false") {
      const data = await SendMobile(account, mobile);
      if (!data || data.error) {
        resolve({
          ...data,
          status: "error",
        });
      } else {
        resolve({
          ...data,
          status: "success",
        });
      }
    } else {
      resolve({
        error: true,
        status: "accounterror",
      });
    }
  });
}

async function SendMobile(account, mobile) {
  return new Promise(async (resolve, reject) => {
    const otp_data = await GenerateMobileOTP(account);

    if (!otp_data) {
      resolve(false);
      return;
    }

    const { type, otp } = otp_data;

    const data = await SendMobileOTPAPI(mobile, type, otp);
    resolve({
      error: !data,
      type: type,
    });
  });
}

module.exports = SendMobileOTP;

