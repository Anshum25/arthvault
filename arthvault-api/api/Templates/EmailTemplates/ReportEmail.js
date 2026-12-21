// Email that delivers a scheduled client report (factsheet or gain & loss).
// Rebuilt after recovery (original HTML was lost).
const brand = require("../../../config/brand");
const { EmailLayout, button, escapeHtml, COLORS } = require("./_layout");

function ReportEmail(report_type, report_url) {
    // Same labels the caller (CronManagement/ReportsCron) uses in the subject line
    const report_label = report_type === "factsheet" ? "Factsheet Report" : "Gain & Loss Report";

    const content = `
    <p style="margin:0 0 12px;">Hello,</p>
    <p style="margin:0 0 12px;">Your ${escapeHtml(report_label)} from ${escapeHtml(brand.BRAND_NAME)} is ready.</p>
    ${report_url ? button("Download report", report_url) : ""}
    <p style="margin:0;color:${COLORS.muted};font-size:13px;">If the button does not work, copy this link into your browser:<br/>
      <span style="word-break:break-all;">${escapeHtml(report_url)}</span></p>`;

    return EmailLayout(report_label, content);
}

module.exports = { ReportEmail };
