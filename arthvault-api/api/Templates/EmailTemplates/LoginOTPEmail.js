// Email sent with a login OTP. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../config/brand");
const { EmailLayout, escapeHtml, COLORS } = require("./_layout");

function LoginOTPEmail(otp) {
    const content = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 12px;">Use the one-time password below to sign in to ${escapeHtml(brand.BRAND_NAME)}.</p>
    <p style="margin:24px 0;text-align:center;">
      <span style="display:inline-block;padding:14px 28px;border:1px dashed ${COLORS.primary};border-radius:8px;font-size:28px;font-weight:700;letter-spacing:6px;color:${COLORS.primary};">${escapeHtml(otp)}</span>
    </p>
    <p style="margin:0 0 12px;">Do not share this code with anyone. ${escapeHtml(brand.BRAND_NAME)} will never ask you for it.</p>
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not try to sign in, you can ignore this email.</p>`;

    return EmailLayout("Your sign-in code", content);
}

module.exports = { LoginOTPEmail };
