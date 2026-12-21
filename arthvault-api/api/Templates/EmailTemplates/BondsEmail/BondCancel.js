const brand = require("../../../../config/brand");
const { EmailLayout, detailsTable, escapeHtml } = require("../_layout");

function BondCancel(name, account_id, bond, amount, tran_no) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>Your bond order has been cancelled. The details are below.</p>
        ${detailsTable([
            ["Account ID", account_id],
            ["Bond", bond],
            ["Amount", amount],
            ["Transaction no.", tran_no],
        ])}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Bond order cancelled", content);
}

module.exports = { BondCancel };
