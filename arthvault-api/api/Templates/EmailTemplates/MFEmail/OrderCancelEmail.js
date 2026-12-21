const brand = require("../../../../config/brand");
const { EmailLayout, escapeHtml } = require("../_layout");
const { pick, greeting, rowsTable } = require("./TransactionEmail");

// Sent after mutual fund orders are cancelled (OrderCancelController).
// transactions: mf_orderbook rows that were cancelled.
function OrderCancelEmail(clientData, transactions) {
    const table = rowsTable(transactions, [
        ["Scheme", (t) => pick(t, ["scheme_name", "scheme_code"])],
        ["Folio", (t) => pick(t, ["folio_no"])],
        ["Amount", (t) => pick(t, ["amount", "order_amount"])],
        ["Order no.", (t) => pick(t, ["transaction_ref_number", "trxn_order_id"])],
    ]);

    const content = `
        ${greeting(clientData)}
        <p>Your mutual fund order has been cancelled. The details are below.</p>
        ${table}
        <p>You can see your orders at any time in your ${escapeHtml(brand.BRAND_NAME)} account.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Order cancelled", content);
}

module.exports = { OrderCancelEmail };
