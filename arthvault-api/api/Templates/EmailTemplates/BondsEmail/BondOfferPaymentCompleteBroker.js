const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function BondOfferPaymentCompleteBroker(bond, amount, price, ytm, tran_no, url) {
    const content = `
        <p>Hello,</p>
        <p>Payment has been completed for the bond purchase below.</p>
        ${detailsTable([
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        ${url ? button("Open transaction", url) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond payment complete", content);
}

module.exports = { BondOfferPaymentCompleteBroker };
