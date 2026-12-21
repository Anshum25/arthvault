// Internal notification of a new unlisted shares enquiry.
// Rebuilt after recovery (original HTML was lost; no callers were recovered).
const { EmailLayout, detailsTable, escapeHtml } = require("./_layout");

function UnlistedSharesEnquiryEmail(
    orderType,
    shares_name,
    name,
    email,
    mobile,
    price,
    qty,
    approx_val,
    inquiryDate
) {
    const content = `
    <p style="margin:0 0 12px;">A new ${escapeHtml(orderType)} enquiry for unlisted shares has been received.</p>
    ${detailsTable([
        ["Enquiry type", orderType],
        ["Shares", shares_name],
        ["Name", name],
        ["Email", email],
        ["Mobile", mobile],
        ["Price", price],
        ["Quantity", qty],
        ["Approx. value", approx_val],
        ["Enquiry date", inquiryDate],
    ])}`;

    return EmailLayout("New unlisted shares enquiry", content);
}

module.exports = { UnlistedSharesEnquiryEmail };
