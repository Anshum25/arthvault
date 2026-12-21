// Reminder to submit the UTR (bank reference) for an NEFT/RTGS payment.
// Rebuilt after recovery (original HTML was lost).
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function UTRInput(name, account_code, fund_name, amount, tran_no) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Once you have made the NEFT/RTGS transfer for the transaction below, please submit its UTR (bank reference number) so it can be matched to your order.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["Amount", formatAmount(amount)],
        ["Transaction no.", tran_no],
    ])}
    ${button(`Open ${brand.BRAND_NAME}`, brand.APP_URL)}`;

    return EmailLayout("Submit your UTR number", content);
}

module.exports = { UTRInput };
