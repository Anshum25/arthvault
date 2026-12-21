// Mutual fund purchase payment email (NEFT/RTGS, UPI or payment link).
// Rebuilt after recovery (original HTML was lost).
// Callers: NSEAccount controller. transaction_details are NSE order rows
// (scheme_code, order_amount, trxn_order_id / order_id, trxn_status); transfer_data
// rows line up with them by index (scheme_name, selectedAmount), as in insertOrderBook.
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

function paymentInstructions(payment_type, bank_name, payment_link) {
    const type = String(payment_type || "").toUpperCase();

    if (type.includes("NEFT") || type.includes("RTGS")) {
        const fromBank = bank_name ? ` from your ${escapeHtml(bank_name)} account` : "";
        return `
    <p style="margin:0 0 12px;">Please transfer the amount by NEFT/RTGS${fromBank}. After the transfer, submit the UTR (bank reference number) using the button below so the payment can be matched to your order.</p>
    ${payment_link ? button("Submit UTR number", `${brand.APP_URL}/utr-submit/${encodeURIComponent(payment_link)}`) : ""}`;
    }

    if (type.includes("UPI")) {
        return `
    <p style="margin:0 0 12px;">Please complete the payment in your UPI app using the payment request sent to your UPI ID.</p>`;
    }

    if (isWebLink(payment_link)) {
        return `
    <p style="margin:0 0 12px;">Please complete the payment using the secure link below.</p>
    ${button("Pay now", payment_link)}`;
    }

    return `
    <p style="margin:0 0 12px;color:${COLORS.muted};">The payment link was not available when this email was sent.</p>`;
}

function generateTransactionEmail({
    trans_type, // "SIP" or "LUMPSUM"
    clientData,
    transaction_details,
    transfer_data,
    payment_type, // "NETBANKING" | "NEFT" | "UPI"
    bank_name,
    payment_link
}) {
    const txns = Array.isArray(transaction_details) ? transaction_details : [];
    const transfers = Array.isArray(transfer_data) ? transfer_data : [];
    const first = txns[0] || {};

    const ordersTable = listTable(
        ["Scheme", "Order ID", "Amount"],
        txns.map((t, i) => {
            const transfer = transfers[i] || {};
            return [
                transfer.scheme_name || transfer.Scheme_Name || t.scheme_code,
                t.trxn_order_id || t.order_id,
                formatAmount(t.order_amount || transfer.selectedAmount),
            ];
        })
    );

    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(clientName(clientData))},</p>
    <p style="margin:0 0 12px;">Your mutual fund ${trans_type === "SIP" ? "SIP " : ""}order has been placed and is awaiting payment.</p>
    ${detailsTable([
        ["Client code", first.client_code || (clientData && clientData.client_code)],
        ["Reference no.", first.order_ref_number],
        ["Payment mode", payment_type],
        ["Bank", bank_name],
    ])}
    ${ordersTable}
    ${paymentInstructions(payment_type, bank_name, payment_link)}`;

    return EmailLayout("Complete your mutual fund payment", content);
}

module.exports = { generateTransactionEmail };
