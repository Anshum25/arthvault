// Emails confirming a customer's request to activate a vertical.
// Rebuilt after recovery (original HTML was lost). Activation itself is
// confirmed later by the VerticalActivation email.
const brand = require("../../../config/brand");
const { EmailLayout, escapeHtml } = require("./_layout");

function activationRequestEmail(vertical, customer_name) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(customer_name)},</p>
    <p style="margin:0 0 12px;">We have received your request to activate ${escapeHtml(vertical)} on your ${escapeHtml(brand.BRAND_NAME)} account.</p>
    <p style="margin:0;">Our team will review it, and we will email you once it has been activated.</p>`;

    return EmailLayout(`${vertical} activation request received`, content);
}

function EquityActivationRequestEmail(customer_name) {
    return activationRequestEmail("Equity", customer_name);
}

function MutualFundsActivationRequestEmail(customer_name) {
    return activationRequestEmail("Mutual Funds", customer_name);
}

module.exports = { EquityActivationRequestEmail, MutualFundsActivationRequestEmail };
