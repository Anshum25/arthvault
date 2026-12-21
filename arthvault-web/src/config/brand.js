// Central place for everything brand- or business-specific in the web app.
// Values come from .env (REACT_APP_* variables are baked in at build time).
// See .env.example for the full list.

const env = process.env;

const BRAND = {
    NAME: env.REACT_APP_BRAND_NAME || "Arthvault",
    COMPANY_LEGAL_NAME: env.REACT_APP_COMPANY_LEGAL_NAME || "",
    // Marketing / home site the root path redirects to in production
    SITE_URL: (env.REACT_APP_SITE_URL || "").replace(/\/$/, ""),
    SUPPORT_EMAIL: env.REACT_APP_SUPPORT_EMAIL || "",
    ACCOUNTS_EMAIL: env.REACT_APP_ACCOUNTS_EMAIL || env.REACT_APP_SUPPORT_EMAIL || "",
    // Full number with country code, digits only, e.g. 919876543210
    WHATSAPP_NUMBER: env.REACT_APP_WHATSAPP_NUMBER || "",
    HELP_URL: env.REACT_APP_HELP_URL || env.REACT_APP_SITE_URL || "",
};

export default BRAND;
