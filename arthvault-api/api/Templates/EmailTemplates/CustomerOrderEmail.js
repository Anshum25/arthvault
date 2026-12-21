const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml, COLORS } = require("./_layout");

// First non-empty value among the given keys (order rows come from order_book
// and stock config objects, which do not always use the same key casing).
function pick(row, keys) {
    if (!row || typeof row !== "object") return "";
    for (const key of keys) {
        const value = row[key];
        if (value !== undefined && value !== null && value !== "") return value;
    }
    return "";
}

const COLUMNS = [
    ["Stock", ["stockCode", "StockCode", "symbol", "Symbol"]],
    ["ISIN", ["isin", "ISIN"]],
    ["Side", ["Side", "side"]],
    ["Quantity", ["Quantity", "quantity"]],
    ["Order type", ["orderType", "order_type", "OrderType"]],
    ["Limit price", ["limitPrice", "limit_price", "LimitPrice"]],
];

function ordersTable(orders) {
    const rows = Array.isArray(orders) ? orders : [];
    if (rows.length === 0) return "<p>No order lines were included.</p>";
    const cell = `padding:8px 10px;border-bottom:1px solid ${COLORS.border};font-size:13px;`;
    const head = COLUMNS.map(([label]) => `<th align="left" style="${cell}color:${COLORS.muted};">${escapeHtml(label)}</th>`).join("");
    const body = rows
        .map((row) => `<tr>${COLUMNS.map(([, keys]) => `<td style="${cell}color:${COLORS.text};">${escapeHtml(pick(row, keys))}</td>`).join("")}</tr>`)
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};"><tr>${head}</tr>${body}</table>`;
}

// Internal summary of the trades placed for a customer order.
function CustomerOrderEmail(name, user_order_id, orders) {
    const content = `
        <p>Hello,</p>
        <p>The following trades have been placed for a customer.</p>
        ${detailsTable([
            ["Customer", name],
            ["Order ID", user_order_id],
        ])}
        ${ordersTable(orders)}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Customer trades", content);
}

// RouteOrder.js imports this module directly as the function.
module.exports = CustomerOrderEmail;
module.exports.CustomerOrderEmail = CustomerOrderEmail;
