// Email sent when a customer's vertical (e.g. Equity, Mutual Funds) is activated.
// Rebuilt after recovery (original HTML was lost).
const brand = require("../../../config/brand");
const { EmailLayout, button, escapeHtml } = require("./_layout");

function VerticalActivation(vertical, name) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Your ${escapeHtml(vertical)} account on ${escapeHtml(brand.BRAND_NAME)} is now active.</p>
    ${button(`Sign in to ${brand.BRAND_NAME}`, `${brand.APP_URL}/login`)}`;

    return EmailLayout(`${vertical || ""} account activated`.trim(), content);
}

module.exports = { VerticalActivation };
