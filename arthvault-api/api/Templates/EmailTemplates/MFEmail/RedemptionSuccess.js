// Email asking the customer to authorise a placed redemption (subject: "Authorise
// Redemption Transaction"). Rebuilt after recovery (original HTML was lost).
// redemptionDetails (optional): [{ schemeName, folioNo, orderId, amount, units, currentNav, status }]
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml, COLORS } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "\u20B9" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function listTable(headers, rows) {
    if (!rows.length) return "";
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;text-align:left;`;
    const head = headers.map((h) => `<th style="${cell}background:${COLORS.background};color:${COLORS.muted};">${escapeHtml(h)}</th>`).join("");
    const body = rows
        .map((r) => `<tr>${r.map((c) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

function RedemptionSuccess(name, account_code, fund_name, amount, tran_no, units, nav, authlink, redemptionDetails = null) {
    const details = Array.isArray(redemptionDetails) ? redemptionDetails : [];

    const schemesTable = details.length > 1
        ? listTable(
            ["Scheme", "Folio", "Order ID", "Amount", "Units", "NAV"],
            details.map((d) => [d.schemeName, d.folioNo, d.orderId, formatAmount(d.amount), d.units, d.currentNav])
        )
        : "";

    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Your mutual fund redemption order has been placed. Please authorise it to complete the transaction.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["Total amount", formatAmount(amount)],
        ["Units", units],
        ["NAV", nav],
        ["Order ID", tran_no],
    ])}
    ${schemesTable}
    ${authlink
        ? button("Authorise redemption", authlink)
        : `<p style="margin:0 0 12px;color:${COLORS.muted};">The authorisation link was not available when this email was sent.</p>`}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not place this redemption on ${escapeHtml(brand.BRAND_NAME)}, do not authorise it.</p>`;

    return EmailLayout("Authorise your redemption", content);
}

module.exports = { RedemptionSuccess };
