const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const { FamilyCustomerOTPEmail } = require("../../Templates/EmailTemplates/FamilyCustomerOTPEmail");
const SendEmail = require("../../Common/SendEmail");
const queryAsync = require("../../Common/QueryAsync");

async function SendCustomerOTP(portfolio_id, customer_email, customer_pan) {

    const customer_details = await CustomerDetails(customer_email, customer_pan);
    if (!customer_details) {
        return {
            error: true,
            exists: false,
            portfolio_exists: false
        }
    }

    const customer_exists_portfolio = await CustomerExistsPortfolio(portfolio_id, customer_pan);

    if (customer_exists_portfolio) {
        return {
            error: true,
            exists: true,
            portfolio_exists: true
        }
    }

    const portfolio_info = await GetPortfolioInfo(portfolio_id);

    if (!portfolio_info) {
        return {
            error: true,
            exists: true,
            portfolio_exists: false
        }
    }

    const otp = Math.floor((100000 + (Math.random() * 900000) + 1));
    const subject = `Family Portfolio Addition`;
    const html = FamilyCustomerOTPEmail(titleCase(portfolio_info.name), portfolio_info.portfolio_name, otp);

    const email_sent = await SendEmail([customer_email], subject, '', html, [], brand.INTERNAL_BCC);

    if (!email_sent) {
        return {
            error: true
        }
    }


    return {
        error: false,
        otp: otp,
        customer_details
    }

}

async function CustomerDetails(customer_email, customer_pan) {
    return new Promise(async (resolve, reject) => {
        const sql = `SELECT * FROM swiftfolios_accounts WHERE email=${sqlEsc(customer_email)} AND pan=${sqlEsc(customer_pan)} AND user_role IN ('BRC','MAC')`;
        const data = await queryAsync(sql);
        resolve((data && data.length > 0) ? data[0] : false);
    });
}

async function CustomerExistsPortfolio(portfolio_id, customer_pan) {
    return new Promise(async (resolve, reject) => {
        const sql = `SELECT T1.* FROM swiftfolios_accounts AS T1 INNER JOIN customer_family_portfolios AS T2 ON T1.account_code = T2.portfolio_customer WHERE T1.pan=${sqlEsc(customer_pan)} AND T2.portfolio_id=${sqlEsc(portfolio_id)} AND T2.portfolio_customer_status='active'`;
        const data = await queryAsync(sql);
        resolve(data.length > 0 ? true : false);
    });
}

async function GetPortfolioInfo(portfolio_id) {
    return new Promise(async (resolve, reject) => {
        const sql = `SELECT T1.*,T2.* FROM swiftfolios_accounts AS T1 INNER JOIN family_portfolios AS T2 ON T1.account_code = T2.portfolio_owner WHERE T2.portfolio_id=${sqlEsc(portfolio_id)}`;
        const data = await queryAsync(sql);
        resolve((data && data.length > 0) ? data[0] : false);
    });
}

function titleCase(string) {
    if (!string) return ''
    return string.toLowerCase().replace(/\b\w/g, s => s.toUpperCase());
}

module.exports = SendCustomerOTP;
