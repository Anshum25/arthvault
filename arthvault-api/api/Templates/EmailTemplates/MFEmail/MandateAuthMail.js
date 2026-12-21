// Email asking the customer to authorise a bank mandate (subject: "Mandate Authorisation").
// Rebuilt after recovery (original HTML was lost).
// New registration: regdata = [{ client_code, amount, account_no, start_date, end_date, ... }], bankName.
// Resend: regdata/bankName are null and mandate = { mandateId, bankName, bankAccountNumber, amount }.
// clientData is an object on registration and an array on resend.
const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml, COLORS } = require("../_layout");

function formatAmount(value) {
    if (value === undefined || value === null || value === "") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) return String(value);
    return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Customer name from an NSE client record (primary holder name parts)
function clientName(client) {
    if (!client) return "";
    const parts = [client.primary_holder_first_name, client.primary_holder_middle_name, client.primary_holder_last_name]
        .filter((v) => v && v !== "N/A");
    return parts.length ? parts.join(" ") : client.name || "";
}

function maskAccount(value) {
    if (value === undefined || value === null || value === "") return "";
    const s = String(value);
    return s.length > 4 ? `XXXX${s.slice(-4)}` : s;
}

function generateMandateAuthEmail({
    regdata, bankName, clientData, authLink, mandate,
}) {
    const client = Array.isArray(clientData) ? clientData[0] : clientData;
    const reg = (Array.isArray(regdata) ? regdata[0] : regdata) || {};
    const m = mandate || {};

    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(clientName(client))},</p>
    <p style="margin:0 0 12px;">A bank mandate has been set up for your ${escapeHtml(brand.BRAND_NAME)} mutual fund account. Please authorise it to activate it.</p>
    ${detailsTable([
        ["Client code", reg.client_code || (client && client.client_code)],
        ["Mandate ID", m.mandateId],
        ["Bank", bankName || m.bankName],
        ["Account", maskAccount(reg.account_no || m.bankAccountNumber)],
        ["Mandate amount", formatAmount(reg.amount || m.amount)],
        ["Start date", reg.start_date],
        ["End date", reg.end_date],
    ])}
    ${authLink
        ? button("Authorise mandate", authLink)
        : `<p style="margin:0 0 12px;color:${COLORS.muted};">The authorisation link was not available when this email was sent.</p>`}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not request this mandate, do not authorise it.</p>`;

    return EmailLayout("Authorise your bank mandate", content);
}

module.exports = { generateMandateAuthEmail };
