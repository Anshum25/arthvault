const brand = require("../../../../config/brand");
const { EmailLayout, button, escapeHtml } = require("../_layout");
const { pick, greeting, rowsTable } = require("./TransactionEmail");

// SIP cancellation email (XSIPCancelController and the resend-auth-link route).
// authLink: link for the investor to authorise the cancellation (may be empty).
// (File name spelling is kept as NSEAccount.js imports it.)
function SipCancelEmail(clientData, transactions, authLink) {
    const table = rowsTable(transactions, [
        ["Scheme", (t) => pick(t, ["scheme_name", "scheme_code"])],
        ["SIP registration no.", (t) => pick(t, ["SIP_Registration_Number", "sip_registration_number"])],
        ["Folio", (t) => pick(t, ["folio_no"])],
        ["Amount", (t) => pick(t, ["amount", "installment_amount", "order_amount"])],
    ]);

    const next = authLink
        ? "To complete the cancellation, please authorise it using the link below."
        : "We will email you when there is an update.";

    const content = `
        ${greeting(clientData)}
        <p>We have received your request to cancel the SIP below.</p>
        ${table}
        <p>${next}</p>
        ${authLink ? button("Authorise cancellation", authLink) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("SIP cancellation", content);
}

module.exports = { SipCancelEmail };
