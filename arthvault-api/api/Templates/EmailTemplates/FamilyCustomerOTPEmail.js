const brand = require("../../../config/brand");
const { EmailLayout, escapeHtml, COLORS } = require("./_layout");

// Sent to a customer who is being added to someone's family portfolio.
function FamilyCustomerOTPEmail(owner_name, portfolio_name, otp) {
    const content = `
        <p>Hello,</p>
        <p>${escapeHtml(owner_name)} has requested to add you to the family portfolio
        <strong>${escapeHtml(portfolio_name)}</strong> on ${escapeHtml(brand.BRAND_NAME)}.</p>
        <p>Use this one-time password (OTP) to confirm the request:</p>
        <p style="margin:20px 0;font-size:28px;font-weight:700;letter-spacing:6px;color:${COLORS.primary};">${escapeHtml(otp)}</p>
        <p>If you did not expect this request, you can ignore this email.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Family portfolio request", content);
}

module.exports = { FamilyCustomerOTPEmail };
