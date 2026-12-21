// Email sent when a customer approves (confirms) their trades.
// Rebuilt after recovery (original HTML was lost).
// `orders` are order_book rows (stockCode, stockName, Side, Quantity, orderType, limitPrice).
const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml, COLORS } = require("./_layout");

function ordersTable(orders) {
    const rows = (Array.isArray(orders) ? orders : []).map((o) => {
        const type = String(o.orderType || o.type || "").toUpperCase();
        const price = type === "LIMIT" ? (o.limitPrice ?? o.limit) : "Market";
        return [o.stockCode || o.symbol, o.stockName || o.name, o.Side || o.side, o.Quantity ?? o.quantity, type, price];
    });
    if (rows.length === 0) return "";

    const headers = ["Symbol", "Name", "Side", "Qty", "Type", "Price"];
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;text-align:left;`;
    const head = headers.map((h) => `<th style="${cell}background:${COLORS.background};color:${COLORS.muted};">${escapeHtml(h)}</th>`).join("");
    const body = rows
        .map((r) => `<tr>${r.map((c) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

function OrderApproveEmail(name, user_order_id, confirmation_time, customer_ip, orders) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">Thank you. Your approval for the trades below has been recorded on ${escapeHtml(brand.BRAND_NAME)}.</p>
    ${detailsTable([
        ["Order ID", user_order_id],
        ["Approved at (IST)", confirmation_time],
        ["Approved from IP", customer_ip],
    ])}
    ${ordersTable(orders)}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If you did not approve these trades, please contact us immediately.</p>`;

    return EmailLayout("Trades approved", content);
}

module.exports = { OrderApproveEmail };
