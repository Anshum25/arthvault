// Email asking a customer to review and confirm trades routed for their account.
// Rebuilt after recovery (original HTML was lost).
// `orders` come from the bulk order request (symbol, isin, side, type, limit, quantity).
const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml, COLORS } = require("./_layout");

function ordersTable(orders) {
    const rows = (Array.isArray(orders) ? orders : []).map((o) => {
        const type = String(o.type || o.orderType || "").toUpperCase();
        const price = type === "LIMIT" ? (o.limit ?? o.limitPrice) : "Market";
        return [o.symbol || o.stockCode, o.isin, o.side || o.Side, o.quantity ?? o.Quantity, type, price];
    });
    if (rows.length === 0) return "";

    const headers = ["Symbol", "ISIN", "Side", "Qty", "Type", "Price"];
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;text-align:left;`;
    const head = headers.map((h) => `<th style="${cell}background:${COLORS.background};color:${COLORS.muted};">${escapeHtml(h)}</th>`).join("");
    const body = rows
        .map((r) => `<tr>${r.map((c) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

function OrderConfirmationEmail(name, user_order_id, customer_url, orders) {
    const content = `
    <p style="margin:0 0 12px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 12px;">The trades below are ready for your review on ${escapeHtml(brand.BRAND_NAME)}. They will be sent for execution only after you confirm them.</p>
    ${detailsTable([["Order ID", user_order_id]])}
    ${ordersTable(orders)}
    ${customer_url ? button("Review and confirm trades", customer_url) : ""}`;

    return EmailLayout("Please confirm your trades", content);
}

module.exports = { OrderConfirmationEmail };
