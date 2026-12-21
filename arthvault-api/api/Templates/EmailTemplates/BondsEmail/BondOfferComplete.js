const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function BondOfferComplete(name, account_id, bond, amount, price, shares, ytm, tran_no, url) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>Your bond purchase is complete. The details are below.</p>
        ${detailsTable([
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Quantity", shares],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        ${url ? button("View details", url) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond purchase complete", content);
}

module.exports = { BondOfferComplete };
