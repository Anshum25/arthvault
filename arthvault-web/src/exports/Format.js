// Shared display formatting for the account pages. Missing values show as "—", never as 0.

export const inr = (n, digits = 2) =>
  n === null || n === undefined || Number.isNaN(Number(n))
    ? "—"
    : `${Number(n) < 0 ? "-" : ""}₹${Math.abs(Number(n)).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

// Signed rupees for gains and losses: +₹1,234.00 / -₹1,234.00.
export const inrSigned = (n, digits = 2) => (n === null || n === undefined ? "—" : `${Number(n) > 0 ? "+" : ""}${inr(n, digits)}`);

export const qty = (n, digits = 4) =>
  n === null || n === undefined ? "—" : Number(n).toLocaleString("en-IN", { maximumFractionDigits: digits });

export const signed = (n, suffix = "") =>
  n === null || n === undefined ? "—" : `${n > 0 ? "+" : ""}${Number(n).toFixed(2)}${suffix}`;

export const tone = (n) => (n > 0 ? "up" : n < 0 ? "down" : "");

// Accepts "2026-12-18", "18-DEC-2026" or an ISO timestamp; shows an Indian-format date (IST).
export function fmtDate(value, withTime = false) {
  if (!value) return "—";
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }
  const t = new Date(s);
  if (Number.isNaN(t.getTime())) return s;
  return t.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });
}
