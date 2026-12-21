// Shared layout for every Arthvault email. Templates build their inner HTML
// and wrap it with EmailLayout(). Inline styles only (email clients ignore <style>).
const brand = require("../../../config/brand");

const COLORS = {
    primary: "#0B3D2E",
    accent: "#C9A227",
    text: "#1F2A27",
    muted: "#5C6B66",
    border: "#E3E8E6",
    background: "#F4F7F6",
};

function escapeHtml(value) {
    if (value === undefined || value === null) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// A two-column key/value table, e.g. detailsTable([["Order ID", id], ["Amount", amt]])
function detailsTable(rows) {
    const body = rows
        .filter((r) => r && r[1] !== undefined && r[1] !== null && r[1] !== "")
        .map(
            ([label, value]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid ${COLORS.border};color:${COLORS.muted};font-size:13px;white-space:nowrap;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid ${COLORS.border};color:${COLORS.text};font-size:14px;font-weight:600;">${escapeHtml(value)}</td>
        </tr>`
        )
        .join("");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;border:1px solid ${COLORS.border};border-radius:8px;">${body}</table>`;
}

function button(label, url) {
    return `<p style="margin:24px 0;"><a href="${escapeHtml(url)}" style="background:${COLORS.primary};color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;display:inline-block;">${escapeHtml(label)}</a></p>`;
}

// title: heading shown in the email; contentHtml: already-safe inner HTML
function EmailLayout(title, contentHtml) {
    const year = new Date().getFullYear();
    return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:${COLORS.background};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.background};padding:24px 0;">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid ${COLORS.border};">
          <tr><td style="background:${COLORS.primary};padding:20px 28px;">
            <span style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.3px;">${escapeHtml(brand.BRAND_NAME)}</span>
            <span style="display:inline-block;width:8px;height:8px;background:${COLORS.accent};border-radius:50%;margin-left:6px;"></span>
          </td></tr>
          <tr><td style="padding:28px;color:${COLORS.text};font-size:15px;line-height:1.6;">
            <h1 style="margin:0 0 16px;font-size:20px;color:${COLORS.primary};">${escapeHtml(title)}</h1>
            ${contentHtml}
          </td></tr>
          <tr><td style="padding:16px 28px;border-top:1px solid ${COLORS.border};color:${COLORS.muted};font-size:12px;">
            This is an automated message from ${escapeHtml(brand.BRAND_NAME)}. Please do not reply to this email.<br/>
            &copy; ${year} ${escapeHtml(brand.BRAND_NAME)}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

module.exports = { EmailLayout, detailsTable, button, escapeHtml, COLORS };
