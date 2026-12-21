const GetAccountDetails = require("../../ClientInfo/GetAccountDetails");
const { decrypt } = require("../../Common/Crypt");
const GetCredentials = require("./GetCredentials");
const SendEmailOTP = require("./SendEmailOTP");
const ValidateOTP = require("./ValidateOTP");

async function SendCustomerTokenOTP(token) {
  const account_code = decrypt(token);
  const account_data = await GetAccountDetails(account_code);

  if (!account_data || account_data.error) {
    return {
      error: true,
    };
  }

  const info = await SendEmailOTP(account_data.data.email, 'USER', 'true');

  return info;
}

async function ValidateCustomerTokenOTP(token,otp) {
  const account_code = decrypt(token);
  const account_data = await GetAccountDetails(account_code);

  if (!account_data || account_data.error) {
    return {
      error: true,
    };
  }

  const info = await ValidateOTP(account_data.data.email, otp, 'USER');
  // Only hand out credentials when the OTP was actually correct.
  if (!info || info.error !== false) {
    return {
      error: true,
    };
  }

  const account_info = await GetCredentials(account_data.data.account_code);

  return account_info;
}

module.exports = { SendCustomerTokenOTP,ValidateCustomerTokenOTP };

