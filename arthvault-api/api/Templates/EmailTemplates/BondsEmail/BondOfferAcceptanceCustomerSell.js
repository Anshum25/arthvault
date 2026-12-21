const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondOfferAcceptanceCustomerSell(name, account_id, bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>You have accepted the offer for your bond sale. The details are below.</p>
        ${detailsTable([
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>We will keep you updated by email as your order progresses.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond sell offer accepted", content);
}

module.exports = { BondOfferAcceptanceCustomerSell };
