const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetOTP } = require("../../../exports/Utils");
const GenerateJWTToken = require("./GenerateJWTToken");
const { SendMobileOTPAPI } = require("./MobileOTP");

async function GetCustomerFromPAN(pan_number) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: false,
      is_exists: false,
    };
  }

  if (account["status"] === "Pending") {
    return {
      error: false,
      is_exists: true,
      is_active: false,
    };
  }

  const pin_data = await GetCustomerPIN(account["account_code"]);

  if (!pin_data) {
    return {
      error: false,
      is_exists: true,
      is_active: true,
      is_pin: false,
      is_login: false,
    };
  }

  if (pin_data["LOGIN"] != 1) {
    return {
      error: false,
      is_exists: true,
      is_active: true,
      is_pin: true,
      is_login: false,
      is_blocked: pin_data["BLOCKED"] == "1" ? true : false,
    };
  }

  return {
    error: false,
    is_exists: true,
    is_active: true,
    is_pin: true,
    is_login: true,
    is_blocked: pin_data["BLOCKED"] == "1" ? true : false,
  };
}

async function SetCustomerPIN(pan_number, pin) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: true,
    };
  }

  const data = await SaveCustomerPIN(account["account_code"], pin);
  return {
    error: !data,
  };
}

async function ValidateCustomerPIN(pan_number, pin) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: true,
    };
  }

  const data = await GetCustomerPIN(account["account_code"]);

  if (!data || data.PIN != pin) {
    return {
      error: true,
    };
  }

  const pan_token = await GenerateJWTToken(pan_number);

  return {
    error: false,
    token: pan_token.token,
  };
}

async function ForgotPIN(pan_number) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: true,
      is_exists: false,
    };
  }

  const OTP = GetOTP(6);

  const data = await SendForgotOTP(account["mobile"], OTP);

  if (!data) {
    return {
      error: true,
    };
  } else {
    return {
      error: false,
      otp: OTP,
    };
  }
}

async function BlockCustomer(pan_number) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: true,
    };
  }

  const data = await UpdateBlockStatus(account["account_code"]);
  return {
    error: !data,
  };
}

async function CustomerLoginApp(pan_number) {
  const account = await GetUserAccount(pan_number);

  if (!account) {
    return {
      error: true,
    };
  }

  const token_data = await GenerateJWTToken(account.account_code);
  return { error: false, ...token_data };
}

async function CustomerLogout(account_code){
  const data = await UpdateLoginStatus(account_code);
  return {
    error: !data
  };
}

async function GetUserAccount(pan_number) {
  try {
    const sql = `SELECT T1.pan,T2.account_code,T2.mobile,T1.status FROM user_accounts AS T1 INNER JOIN swiftfolios_accounts AS T2 ON T1.pan = T2.pan AND T1.primaryemail = T2.email WHERE T1.pan=${sqlEsc(pan_number)} LIMIT 1`;
    const data = await ExecuteQuery(sql);

    if (data && data.length > 0) {
      return data[0];
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function GetCustomerPIN(account_code) {
  try {
    const sql = `SELECT * FROM frontend_app_pin WHERE ACCOUNT_CODE=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql);

    if (data && data.length > 0) {
      return data[0];
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function SaveCustomerPIN(account_code, pin) {
  try {
    const sql = `INSERT INTO frontend_app_pin VALUES(${sqlEsc(account_code)},${sqlEsc(pin)},'0','0') ON DUPLICATE KEY UPDATE LOGIN='0', PIN=${sqlEsc(pin)}`;
    const data = await ExecuteQuery(sql);

    if (data) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function UpdateBlockStatus(account_code) {
  try {
    const sql = `UPDATE frontend_app_pin SET LOGIN='0', BLOCKED='1' WHERE ACCOUNT_CODE=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql);

    if (data) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function UpdateLoginStatus(account_code) {
  try {
    const sql = `UPDATE frontend_app_pin SET LOGIN='0' WHERE ACCOUNT_CODE=${sqlEsc(account_code)}`;
    const data = await ExecuteQuery(sql);

    if (data) {
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

async function SendForgotOTP(mobile, otp) {
  return new Promise(async (resolve, reject) => {
    const data = await SendMobileOTPAPI(mobile, "LOCAL", otp);
    resolve(data);
  });
}

module.exports = {
  GetCustomerFromPAN,
  SetCustomerPIN,
  ValidateCustomerPIN,
  ForgotPIN,
  BlockCustomer,
  CustomerLoginApp,
  CustomerLogout,
};
