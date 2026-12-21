// Email sent when a super user account is created. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("./_layout");

function SuperUserActivation(email, name) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Your ${escapeHtml(brand.BRAND_NAME)} super user account has been activated.</p>
    ${detailsTable([["Login email", email]])}
    ${button(`Sign in to ${brand.BRAND_NAME}`, `${brand.APP_URL}/login`)}`;

    return EmailLayout("Super user account activated", content);
}

module.exports = { SuperUserActivation };
