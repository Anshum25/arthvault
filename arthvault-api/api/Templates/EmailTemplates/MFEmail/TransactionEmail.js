const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml, COLORS } = require("../_layout");

// ---- small presentation helpers (also used by the other MF templates) ----

// First non-empty value among the given keys of an object.
function pick(row, keys) {
    if (!row || typeof row !== "object") return "";
    for (const key of keys) {
        const value = row[key];
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return "";
}

// Display name of the investor from a client account record.
function clientName(clientData) {
    const direct = pick(clientData, ["name", "client_name", "investor_name"]);
    if (direct) return String(direct);
    return ["primary_holder_first_name", "primary_holder_middle_name", "primary_holder_last_name"]
        .map((k) => (clientData && clientData[k] ? String(clientData[k]).trim() : ""))
        .filter(Boolean)
        .join(" ");
}

function greeting(clientData) {
    const name = clientName(clientData);
    return name ? `<p>Hello ${escapeHtml(name)},</p>` : "<p>Hello,</p>";
}

// "LumSum" / "LUMPSUM" / "SIP" -> label shown in the email
function transTypeLabel(trans_type) {
    if (!trans_type) return "";
    return /sip/i.test(String(trans_type)) ? "SIP" : "Lumpsum";
}

// Show only the last 4 digits of a bank account number.
function maskAccount(account_no) {
    if (!account_no) return "";
    const s = String(account_no).trim();
    return s.length > 4 ? `XXXX${s.slice(-4)}` : s;
}

// columns: [[label, (row, index) => value], ...]
function rowsTable(rows, columns) {
    const list = Array.isArray(rows) ? rows : rows ? [rows] : [];
    if (list.length === 0) return "";
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;`;
    const head = columns.map(([label]) => `<th align="left" style="${cell}color:${COLORS.muted};">${escapeHtml(label)}</th>`).join("");
    const body = list
        .map((row, i) => `<tr>${columns.map(([, get]) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(get(row, i))}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

// Order lines of a purchase: scheme, folio, amount, order number.
function purchaseTable(transaction_details, transfer_data) {
    const transfers = Array.isArray(transfer_data) ? transfer_data : [];
    return rowsTable(transaction_details, [
        ["Scheme", (t, i) => pick(transfers[i], ["scheme_name", "SchemeName"]) || pick(t, ["scheme_name", "scheme_code"])],
        ["Folio", (t) => pick(t, ["folio_no"])],
        ["Amount", (t, i) => pick(t, ["order_amount", "amount"]) || pick(transfers[i], ["selectedAmount", "amount"])],
        ["Order no.", (t) => pick(t, ["trxn_order_id", "order_id", "transaction_ref_number"])],
    ]);
}

// ---- template ----

// Purchase payment email (UPI / payment link).
// Callers use transactionEmailBody(trans_type, clientData, transaction_details, transfer_data, payment_type, payment_link).
// One caller (ResendUpiController) passes (clientData, transaction_details, null, null, trans_type, payment_type);
// that order is detected so the email still renders.
function transactionEmailBody(trans_type, clientData, transaction_details, transfer_data, payment_type, payment_link) {
    if (trans_type && typeof trans_type === "object") {
        const args = [trans_type, clientData, transaction_details, transfer_data, payment_type, payment_link];
        [clientData, transaction_details, transfer_data, , trans_type, payment_type] = args;
        payment_link = undefined;
    }

    const isUPI = String(payment_type || "").toUpperCase() === "UPI";
    const instruction = isUPI
        ? "Please complete the payment for your mutual fund purchase using your UPI app."
        : "Please complete the payment for your mutual fund purchase using the link below.";

    const content = `
        ${greeting(clientData)}
        <p>${instruction}</p>
        ${detailsTable([
            ["Investment type", transTypeLabel(trans_type)],
            ["Payment mode", payment_type],
        ])}
        ${purchaseTable(transaction_details, transfer_data)}
        ${payment_link ? button("Complete payment", payment_link) : ""}
        <p>Your order will be processed once the payment is received.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Complete your purchase payment", content);
}

module.exports = {
    transactionEmailBody,
    // helpers shared with the other MF templates
    pick,
    clientName,
    greeting,
    transTypeLabel,
    maskAccount,
    rowsTable,
    purchaseTable,
};
