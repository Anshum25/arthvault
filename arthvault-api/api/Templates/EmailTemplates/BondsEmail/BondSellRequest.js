const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondSellRequest(name, account_id, bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>We have received your bond sell request. The details are below.</p>
        ${detailsTable([
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>We will email you when there is an update.</p>
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond sell request received", content);
}

module.exports = { BondSellRequest };
