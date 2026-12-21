const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondOrderEmailtoBrokers(bond, amount, price, ytm, tran_no) {
    const content = `
        <p>Hello,</p>
        <p>A new bond purchase request has been placed. The details are below.</p>
        ${detailsTable([
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("New bond purchase request", content);
}

module.exports = { BondOrderEmailtoBrokers };
