// Mutual fund unit allotment confirmation. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function UnitConfirmation(name, account_code, fund_name, amount, tran_no, nav, units) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Units have been allotted for your mutual fund transaction. The details are below.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["Amount", formatAmount(amount)],
        ["NAV", nav],
        ["Units", units],
        ["Transaction no.", tran_no],
    ])}
    ${button(`Open ${brand.BRAND_NAME}`, brand.APP_URL)}`;

    return EmailLayout("Units allotted", content);
}

module.exports = { UnitConfirmation };
