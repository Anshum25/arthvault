const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondOrderEmailtoBrokersSell(bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello,</p>
        <p>A new bond sell request has been placed. The details are below.</p>
        ${detailsTable([
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("New bond sell request", content);
}

module.exports = { BondOrderEmailtoBrokersSell };
