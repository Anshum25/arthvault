// Frontend copy of the login OTP email. Rebuilt after recovery (original HTML was lost).
import BRAND from "../../config/brand";

function escapeHtml(value) {
    if (value === undefined || value === null) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function LoginOTPEmail(otp) {
    const name = escapeHtml(BRAND.NAME);
    return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#F4F7F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1F2A27;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #E3E8E6;border-radius:12px;padding:28px;">
      <p style="margin:0 0 16px;font-size:20px;font-weight:700;color:#0B3D2E;">${name}</p>
      <p style="margin:0 0 12px;">Hello,</p>
      <p style="margin:0 0 12px;">Use the one-time password below to sign in to ${name}.</p>
      <p style="margin:24px 0;text-align:center;">
        <span style="display:inline-block;padding:14px 28px;border:1px dashed #0B3D2E;border-radius:8px;font-size:28px;font-weight:700;letter-spacing:6px;color:#0B3D2E;">${escapeHtml(otp)}</span>
      </p>
      <p style="margin:0 0 12px;">Do not share this code with anyone. ${name} will never ask you for it.</p>
      <p style="margin:0;color:#5C6B66;font-size:13px;">If you did not try to sign in, you can ignore this email.</p>
    </div>
  </body>
</html>`;
}

export { LoginOTPEmail };
export default LoginOTPEmail;
