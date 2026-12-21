const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("./_layout");

// Sent to the customer when a funds request has been received for processing.
function FundsProcessEmail(name,type,account_id,utr_number,amount) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>We have received your funds request and it is being processed. The details are below.</p>
        ${detailsTable([
            ["Request type", type],
            ["Account ID", account_id],
            ["UTR number", utr_number],
            ["Amount", amount],
        ])}
        <p>We will email you again once the request has been confirmed.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Funds request received", content);
}

// Internal notification that a funds request needs processing.
function FundsProcessEmailBroker(type,account_id,utr_number,amount,request_url) {
    const content = `
        <p>Hello,</p>
        <p>A new funds request has been submitted and needs processing.</p>
        ${detailsTable([
            ["Request type", type],
            ["Account ID", account_id],
            ["UTR number", utr_number],
            ["Amount", amount],
        ])}
        ${request_url ? button("Open request", request_url) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("New funds request", content);
}

module.exports = { FundsProcessEmail, FundsProcessEmailBroker };
