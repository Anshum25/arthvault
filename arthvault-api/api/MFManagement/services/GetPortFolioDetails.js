const { notRecovered } = require("../../../exports/NotRecovered");
/* [missing line] */
/* [missing line] */
/* [missing line] */
function calculateFIFOInvestmentCost(transactions, currentUnits) {
  const txs = transactions.map(t => ({
    date: new Date(t.transaction_date),
    units: Number(t.units),
    amount: Number(t.amount), type: t.type,
  })).sort((a, b) => a.date - b.date);
  const lots = [];
  for (const tx of txs) {
    if (tx.type === 'Buy') {
      lots.push({ units: tx.units, amount: tx.amount });
    } else if (tx.type === 'Sell') {
      let toSell = Math.abs(tx.units);
      while (toSell > 0 && lots.length > 0) {
        const lot = lots[0];
        const redeemUnits = Math.min(lot.units, toSell);
        const proportion = redeemUnits / lot.units;
        lot.amount -= lot.amount * proportion; lot.units -= redeemUnits;
        toSell -= redeemUnits; if (lot.units === 0) lots.shift();
      }
    }
  }

  let remaining = currentUnits;
  let cost = 0;
  for (const lot of lots) {
    if (remaining <= 0) break;
    const usedUnits = Math.min(lot.units, remaining);
    cost += (usedUnits / lot.units) * lot.amount;
    remaining -= usedUnits;
  }
  return cost;
}
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function getPortfolioSummary(accountCodes) { notRecovered("getPortfolioSummary"); }
