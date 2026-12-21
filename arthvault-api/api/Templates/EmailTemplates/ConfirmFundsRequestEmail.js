const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("./_layout");

// Sent to the customer when their funds request has been confirmed.
function ConfirmFundsRequestEmail(name, type, account_id, utr_number, amount) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>Your funds request has been confirmed. The details are below.</p>
        ${detailsTable([
            ["Request type", type],
            ["Account ID", account_id],
            ["UTR number", utr_number],
            ["Amount", amount],
        ])}
        <p>You can see the latest status of your funds in your ${escapeHtml(brand.BRAND_NAME)} account.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Funds request confirmed", content);
}

module.exports = { ConfirmFundsRequestEmail };
