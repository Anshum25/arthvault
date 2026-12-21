// Mutual fund transaction cancellation notice. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function TransactionCancellation(name, account_code, fund_name, amount, tran_no) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Your mutual fund transaction has been cancelled. The details are below.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["Amount", formatAmount(amount)],
        ["Transaction no.", tran_no],
    ])}
    ${button(`Open ${brand.BRAND_NAME}`, brand.APP_URL)}`;

    return EmailLayout("Transaction cancelled", content);
}

module.exports = { TransactionCancellation };
