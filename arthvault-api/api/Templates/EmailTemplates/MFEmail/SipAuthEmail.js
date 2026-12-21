// Email asking the customer to authorise a SIP registration (subject: "SIP Authorisation").
// Rebuilt after recovery (original HTML was lost).
// transfer_data: the schemes selected for the SIP (scheme_name, selectedAmount).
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


function listTable(headers, rows) {
    if (!rows.length) return "";
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;text-align:left;`;
    const head = headers.map((h) => `<th style="${cell}background:${COLORS.background};color:${COLORS.muted};">${escapeHtml(h)}</th>`).join("");
    const body = rows
        .map((r) => `<tr>${r.map((c) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

function isWebLink(value) {
    return typeof value === "string" && /^https?:\/\//i.test(value);
}

function generateSipAuthEmail({
    trans_type, // "SIP" or "LUMPSUM"
    clientData,
    transfer_data,
    payment_link
}) {
    const transfers = Array.isArray(transfer_data) ? transfer_data : [];
    const isSip = trans_type === "SIP";

    const schemesTable = listTable(
        ["Scheme", isSip ? "SIP amount" : "Amount"],
        transfers.map((t) => [t.scheme_name || t.Scheme_Name || t.scheme_code, formatAmount(t.selectedAmount || t.amount)])
    );

    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(clientName(clientData))},</p>
    <p style="margin:0 0 12px;">Your ${isSip ? "SIP registration" : "mutual fund transaction"} on ${escapeHtml(brand.BRAND_NAME)} has been submitted. Please authorise it to complete the process.</p>
    ${detailsTable([["Client code", clientData && clientData.client_code]])}
    ${schemesTable}
    ${isWebLink(payment_link)
        ? button(isSip ? "Authorise SIP" : "Authorise transaction", payment_link)
        : `<p style="margin:0 0 12px;color:${COLORS.muted};">The authorisation link was not available when this email was sent.</p>`}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not request this, do not authorise it.</p>`;

    return EmailLayout(isSip ? "Authorise your SIP" : "Authorise your transaction", content);
}

module.exports = { generateSipAuthEmail };
