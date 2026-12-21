const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { GetOTP } = require("../../../exports/Utils");
const { GetRoleInfoFromTitle } = require("../../Common/UserRoles");
const SendEmail = require("../../Common/SendEmail");
const { LoginOTPEmail } = require("../../Templates/EmailTemplates/LoginOTPEmail");

// TODO(recovery): value lost (original source unknown). Fixed to PRODUCTION so the OTP is really emailed and never
// logged; DEVELOPMENT mode prints OTPs to the console and must not be switchable by an undocumented setting.
// Local development only: with NODE_ENV=development AND DEV_PRINT_OTP=true, OTPs are written
// to the API log instead of being sent by SMS/email. Never set these on a server.
const WORKING_ENVIRONMENT =
  process.env.NODE_ENV === "development" && process.env.DEV_PRINT_OTP === "true" ? "DEVELOPMENT" : "PRODUCTION";

// TODO(recovery): value lost. Empty on purpose: the fallback query then matches no account.
const USER_ROLES = {};

async function SendEmailOTP(email, role, verify) {

    return new Promise(async (resolve, reject) => {

        const check = await CheckAccountEmail(email, role);

        if ((verify === "true" && check) || (verify === "false")) {
            SendOTPEmail(email).then(() => {
                resolve({
                    error: false,
                    status: "success"
                });
            })
                .catch((err) => {
                    resolve({
                        error: true,
                        status: "error"
                    });
                })
        }
        else {
            resolve({
                error: true,
                status: "accounterror",
            });
        }
    })

}

async function CheckAccountEmail(email, user) {

    return new Promise(async(resolve, reject) => {

        let sql = '';
        if (user === 'SUPERADMIN') {

            const role_info = await GetRoleInfoFromTitle('SUPERADMIN');
            if(!role_info){
                sql = `SELECT * FROM swiftfolios_accounts WHERE email = ${sqlEsc(email)} AND user_role = ${sqlEsc(USER_ROLES.SUPERADMIN)}`;
            }
            else{
                sql = `SELECT * FROM swiftfolios_admin_accounts WHERE email = ${sqlEsc(email)}`;
            }
        }
        else if(user === 'DEALER'){
            sql = `SELECT * FROM swiftfolios_dealer_accounts WHERE email = ${sqlEsc(email)}`;
        }
        else {
            sql = `SELECT * FROM swiftfolios_accounts WHERE email = ${sqlEsc(email)}`;
        }

        const data = await ExecuteQuery(sql);

        if(!data || data.length == 0){
            resolve(false);
        }
        else{
            resolve(true);
        }
        
    })

}

async function SaveOTPEmail(email, otp) {

    const sql = `REPLACE INTO frontend_emailotp (email, otp) VALUES(${sqlEsc(email)},${sqlEsc(otp)})`;
    try{
        await ExecuteQuery(sql);
        return true
    }
    catch(error){
        return false
    }
}

async function SendOTPEmail(email) {
    const otp = GetOTP();
    const db = await SaveOTPEmail(email, otp);

    if(WORKING_ENVIRONMENT === 'DEVELOPMENT'){
        console.log("DEVELOPMENT EMAIL OTP:", otp);
    }
    else{
        await SendEmail([email],`${otp} is your ${brand.BRAND_NAME} OTP`,'',LoginOTPEmail(otp),[],[]);
    }
}

module.exports = SendEmailOTP;
