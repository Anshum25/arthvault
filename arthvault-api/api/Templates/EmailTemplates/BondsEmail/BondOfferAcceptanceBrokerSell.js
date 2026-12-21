const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondOfferAcceptanceBrokerSell(bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello,</p>
        <p>The customer has accepted the offer for the bond sale below.</p>
        ${detailsTable([
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond sell offer accepted", content);
}

module.exports = { BondOfferAcceptanceBrokerSell };
