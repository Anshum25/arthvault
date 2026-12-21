const {
  validateEmail,
  checkLength,
  validatePhoneNumber,
} = require("../../../exports/Validation");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");

async function SignupValidateOTP(type, value, otp) {
  if (type == "email" && !validateEmail(value)) {
    return { error: true, message: "Enter Valid Email" };
  }
  if (type == "number" && !validatePhoneNumber(value)) {
    return { error: true, message: "Enter Valid MobileNumber" };
  }
  if (!checkLength(otp, 6))
    return { error: true, message: "OTP should be 6 length" };

  const table = type == "email" ? "frontend_emailotp" : "frontend_mobileotp";
  const idColumnName = type == "email" ? "email" : "mobile";

  try {
    const data = await CustomerValidateOtp(value, otp, table, idColumnName);
    if (data.length > 0 && data[0].otp === otp) {
      // Use the OTP up so it cannot be replayed.
      await ExecuteQuery(`DELETE FROM ${table} WHERE ${idColumnName} = ? AND otp = ?`, [value, otp]);
      return { error: false, message: "OTP Valid" };
    } else {
      return { error: true, message: "OTP is incorrect" };
    }
  } catch (error) {
    console.error("SignupValidateOTP failed:", error && (error.code || error.name));
    return { error: true, message: "Could not verify OTP" };
  }
}

const CustomerValidateOtp = async (identifier, otp, table, idColumnName) => {
  return new Promise(async (resolve, reject) => {
    const checkQuery = `SELECT * FROM ${table} WHERE ${idColumnName} = ?`;
    const checkParams = [identifier];

    try {
      const data = await ExecuteQuery(checkQuery, checkParams);
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = SignupValidateOTP;

