const brand = require("../../../config/brand");
const { EmailLayout, button, escapeHtml } = require("./_layout");

// Sent after a customer completes sign-up.
function CustomerRegistrationEmail(customer_name) {
    const content = `
        <p>Hello ${escapeHtml(customer_name)},</p>
        <p>Thank you for registering with ${escapeHtml(brand.BRAND_NAME)}. Your account registration is complete.</p>
        <p>You can sign in at any time to continue setting up your account.</p>
        ${button("Sign in", `${brand.APP_URL}/login`)}
        <p>Regards,<br/>Team ${escapeHtml(brand.BRAND_NAME)}</p>`;
    return EmailLayout("Registration complete", content);
}

module.exports = { CustomerRegistrationEmail };
