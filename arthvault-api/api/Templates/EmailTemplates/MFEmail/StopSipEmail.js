// Request to authorise stopping a SIP. Rebuilt after recovery (original HTML was lost).
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml, COLORS } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StopSipEmail(name, account_code, fund_name, amount, tran_no, units, nav, authlink) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">We have received a request to stop the SIP below. Please authorise it to complete the request.</p>
    ${detailsTable([
        ["Account code", account_code],
        ["Scheme", fund_name],
        ["SIP amount", formatAmount(amount)],
        ["Units", units],
        ["NAV", nav],
        ["Transaction no.", tran_no],
    ])}
    ${authlink
        ? button("Authorise SIP stop", authlink)
        : `<p style="margin:0 0 12px;color:${COLORS.muted};">The authorisation link was not available when this email was sent.</p>`}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not request this, do not authorise it.</p>`;

    return EmailLayout("Authorise your SIP stop request", content);
}

module.exports = { StopSipEmail };
