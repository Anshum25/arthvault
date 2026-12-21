const { EncryptText } = require("../../../exports/ChoiceEncrypt");
const { SwiftEncryptText } = require("../../../exports/SwiftEncrypt");
const { GenerateMobileOTP, SendMobileOTPAPI } = require("./MobileOTP");
const { GetCustomerFromCustomerID } = require("./UserInfo");

async function CustomerLogin(customer_id, customer_password) {


  const account_data = await GetCustomerFromCustomerID(customer_id);
  if (!account_data) {
    return {
      error: true,
      message: "No account found with the given credentials",
    };
  }

  const { customer_password: pass, mobile, login_timestamp } = account_data;

  if (SwiftEncryptText(customer_password) != pass && EncryptText(customer_password) != pass) {
    return {
      error: true,
      message: "Please enter valid password",
    };
  }

  if(login_timestamp === null){
    return {
      error: true,
      first_login: true,
    };
  }

  const otp_data = await GenerateMobileOTP(account_data);

  if (!otp_data) {
    return {
      error: true,
    };
  }

  const { type, otp } = otp_data;

  const data = await SendMobileOTPAPI(mobile, type, otp);
  return {
    error: !data,
    type: type,
  };

}



module.exports = CustomerLogin;

