// Mutual fund redemption failure notice. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function RedemptionFailure(name, account_code, fund_name, amount, tran_no) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Your mutual fund redemption request could not be processed. The details are below.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["Amount", formatAmount(amount)],
        ["Transaction no.", tran_no],
    ])}
    <p style="margin:0 0 12px;">Please sign in to review the request or place it again.</p>
    ${button(`Open ${brand.BRAND_NAME}`, brand.APP_URL)}`;

    return EmailLayout("Redemption request not processed", content);
}

module.exports = { RedemptionFailure };
