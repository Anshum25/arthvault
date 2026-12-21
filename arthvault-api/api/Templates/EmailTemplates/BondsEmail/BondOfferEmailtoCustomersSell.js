const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function BondOfferEmailtoCustomersSell(name, account_id, bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>You have received an offer for your bond sale request. The details are below.</p>
        ${detailsTable([
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>Sign in to your account to review the offer.</p>
        ${button("Sign in", `${brand.APP_URL}/login`)}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("New offer for your bond sale", content);
}

module.exports = { BondOfferEmailtoCustomersSell };
