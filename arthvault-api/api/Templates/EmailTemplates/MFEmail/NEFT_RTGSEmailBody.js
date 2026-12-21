const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");
const { greeting, transTypeLabel, maskAccount, purchaseTable } = require("./TransactionEmail");

// Purchase payment by NEFT/RTGS. payment_link is the token generated in
// NSEAccount.js; the web app's /utr-submit/:orderId page decodes it so the
// customer can submit the UTR number of their transfer.
function NEFT_RTGSEmailBody({
    trans_type,
    clientData,
    transaction_details,
    transfer_data,
    payment_type,
    bank_name,
    payment_link,
} = {}) {
    const first = Array.isArray(transaction_details) ? transaction_details[0] : transaction_details;
    const utrUrl = payment_link ? `${brand.APP_URL}/utr-submit/${encodeURIComponent(payment_link)}` : "";

    const content = `
        ${greeting(clientData)}
        <p>You have chosen to pay for your mutual fund purchase by ${escapeHtml(payment_type || "NEFT/RTGS")}.
        Please make the transfer from the bank account below and then submit its UTR number using the link in this email.</p>
        ${detailsTable([
            ["Investment type", transTypeLabel(trans_type)],
            ["Payment mode", payment_type],
            ["Bank", bank_name],
            ["Bank account", maskAccount(first && first.account_no)],
        ])}
        ${purchaseTable(transaction_details, transfer_data)}
        ${utrUrl ? button("Submit UTR number", utrUrl) : ""}
        <p>Your order will be processed once the payment is received.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Complete your NEFT/RTGS payment", content);
}

module.exports = { NEFT_RTGSEmailBody };
