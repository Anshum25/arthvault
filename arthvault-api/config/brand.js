// Central place for everything brand- or business-specific.
// All values come from .env so this codebase carries no hard-coded names,
// domains, mailboxes or phone numbers. See .env.example for the full list.

function list(value) {
    if (!value) return [];
    return value.split(",").map((v) => v.trim()).filter(Boolean);
}

const env = process.env;

const BRAND_NAME = env.BRAND_NAME || "Arthvault";

module.exports = {
    BRAND_NAME,
    // Short lowercase name used in generated file names, e.g. "newbrand-trades-123.xlsx"
    BRAND_SLUG: env.BRAND_SLUG || BRAND_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-"),

    // Public URL of the web app (no trailing slash), e.g. https://www.example.com
    APP_URL: (env.APP_URL || "http://localhost:3000").replace(/\/$/, ""),
    // Public URL of this API (no trailing slash), used for payment callbacks
    API_PUBLIC_URL: (env.API_PUBLIC_URL || `http://localhost:${env.APP_PORT || 10000}`).replace(/\/$/, ""),

    // Mailboxes
    BACKOFFICE_EMAIL: env.BACKOFFICE_EMAIL || "",
    // Internal team copied (BCC) on customer emails; comma-separated
    INTERNAL_BCC: list(env.INTERNAL_BCC_EMAILS),
    // Broker compliance mailboxes copied on trade confirmations; comma-separated
    BROKER_COMPLIANCE_EMAILS: list(env.BROKER_COMPLIANCE_EMAILS),

    // WhatsApp number (10 digits, no +91) that receives pay-in / payout alerts
    OPS_WHATSAPP_NUMBER: env.OPS_WHATSAPP_NUMBER || "",
};
