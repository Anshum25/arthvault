const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("../_layout");

function BondOfferAcceptanceContractNoteUploadSell(name, account_id, bond, amount, price, ytm, tran_no, url) {
    const content = `
        <p>Hello,</p>
        <p>A contract note has been uploaded for the bond sale below.</p>
        ${detailsTable([
            ["Customer", name],
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Price", price],
            ["Yield (YTM)", ytm],
            ["Transaction no.", tran_no],
        ])}
        ${url ? button("View contract note", url) : ""}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Contract note uploaded (bond sale)", content);
}

module.exports = { BondOfferAcceptanceContractNoteUploadSell };
