const {ExecuteQuery} = require("../../../exports/ExecuteQuery");
async function getLatestNAVMap(year) {
  const tableName = `mf_master_nav_${year}`;

  const columnsRaw = await ExecuteQuery(`SHOW COLUMNS FROM ${tableName}`);
  const dateColumns = columnsRaw
    .map(col => col.Field)
    .filter(f => /^\d{2}-\d{2}-\d{4}$/.test(f))
    .sort((a, b) => {
      const [d1, m1, y1] = a.split('-').map(Number);
      const [d2, m2, y2] = b.split('-').map(Number);
      return new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1);
    });

  if (dateColumns.length === 0) {
    throw new Error(`No date columns found in table ${tableName}`);
  }

  const latestDateCol = dateColumns[0];

  const rows = await ExecuteQuery(`
    SELECT ISIN_Div_Payout, ISIN_Div_Reinvestment, \`${latestDateCol}\` AS latest_nav
    FROM ${tableName}
  `);

  const navMap = new Map();
  for (const row of rows) {
    if (row.ISIN_Div_Payout) navMap.set(row.ISIN_Div_Payout, row.latest_nav);
    if (row.ISIN_Div_Reinvestment) navMap.set(row.ISIN_Div_Reinvestment, row.latest_nav);
  }

  return navMap;
}

module.exports = getLatestNAVMap;

