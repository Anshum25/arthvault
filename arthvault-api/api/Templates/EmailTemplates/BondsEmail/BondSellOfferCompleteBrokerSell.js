const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

// Function name kept as recovered; also exported under this file's name.
function BondOrderEmailtoBrokersSell(bond, amount, price, ytm, tran_no, url) {
    const content = `
        <p>Hello,</p>
        <p>The bond sale below has been completed.</p>
        ${detailsTable([
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        ${url ? button("Open transaction", url) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond sale complete", content);
}

module.exports = { BondOrderEmailtoBrokersSell, BondSellOfferCompleteBrokerSell: BondOrderEmailtoBrokersSell };
