// Notification that a super user signed in to a user's account.
// Rebuilt after recovery (original HTML was lost; no callers were recovered).
const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml, COLORS } = require("./_layout");

function SuperUserLoginEmail(user_name, super_user_name) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(user_name)},</p>
    <p style="margin:0 0 12px;">This is to let you know that ${escapeHtml(super_user_name)} has signed in to access your ${escapeHtml(brand.BRAND_NAME)} account.</p>
    ${detailsTable([
        ["Account holder", user_name],
        ["Accessed by", super_user_name],
    ])}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not expect this, please raise it with your ${escapeHtml(brand.BRAND_NAME)} contact.</p>`;

    return EmailLayout("Account access notification", content);
}

module.exports = { SuperUserLoginEmail };
