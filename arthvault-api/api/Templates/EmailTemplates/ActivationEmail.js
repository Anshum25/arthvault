const brand = require("../../../config/brand");
const { EmailLayout, detailsTable, button, escapeHtml } = require("./_layout");

// Account activation email with the customer's login details.
function ActivationEmail(customer_id, customer_password, name) {
    const content = `
        <p>Hello ${escapeHtml(name)},</p>
        <p>Your ${escapeHtml(brand.BRAND_NAME)} account has been activated. You can now sign in with the details below.</p>
        ${detailsTable([
            ["Customer ID", customer_id],
            ["Password", customer_password],
        ])}
        <p>Please keep these details private and do not share them with anyone.</p>
        ${button("Sign in", `${brand.APP_URL}/login`)}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Your account is active", content);
}

module.exports = { ActivationEmail };
