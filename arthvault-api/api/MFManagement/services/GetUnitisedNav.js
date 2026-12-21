const { notRecovered } = require("../../../exports/NotRecovered");
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
function formatDateDDMMYYYY(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}
/* [missing line] */
function formatDateYYYYMMDD(date) {
  return date.toISOString().split('T')[0];
}
/* [missing line] */
function nextDate(date) {
  const d = new Date(date);
  d.setDate(d.getDate() + 1);
  return d;
}
/* [missing line] */
async function calculateUnitisedNAV(accountCode) { notRecovered("calculateUnitisedNAV"); }
