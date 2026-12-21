// CSV export for statements. Text cells that a spreadsheet would read as a formula (starting with
// = + - @ or a tab/CR) are prefixed with ' so opening the file never runs anything. Numbers are
// written as plain numbers.

const FORMULA_START = /^[=+\-@\t\r]/;

function cell(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  let s = String(v);
  if (FORMULA_START.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// columns: [{ label, value: (row) => any }]
export function toCsv(rows, columns) {
  const lines = [columns.map((c) => cell(c.label)).join(",")];
  for (const r of rows) lines.push(columns.map((c) => cell(c.value(r))).join(","));
  return lines.join("\r\n") + "\r\n";
}

export function downloadCsv(filename, rows, columns) {
  // BOM so Excel reads ₹ and other UTF-8 text correctly.
  const blob = new Blob(["\ufeff", toCsv(rows, columns)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
