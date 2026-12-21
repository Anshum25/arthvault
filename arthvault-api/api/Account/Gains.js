// Realised capital gains from executed stock orders, matched first-in, first-out.
//
// - Only orders whose status says they executed are used, at their executed price.
// - A sale is long-term when the shares were held for more than 12 months (listed equity rule),
//   otherwise short-term. No tax is calculated: rates and exemptions change and depend on the
//   person, so the report only classifies gains.
// - Charges are listed separately; gains are on trade value (quantity x executed price).
// - Shares sold without a matching earlier buy in the order book (for example, bought before
//   ArthVault or transferred in) are reported as "cost unknown", never as zero cost.

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// Indian financial year label for a day: 2026-04-01..2027-03-31 -> "2026-27".
function fyOf(day) {
  const [y, m] = day.split("-").map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
}

function fyRange(fy) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(fy || ""));
  if (!m) return null;
  const start = Number(m[1]);
  if (String((start + 1) % 100).padStart(2, "0") !== m[2]) return null;
  return { from: `${start}-04-01`, to: `${start + 1}-03-31` };
}

// More than 12 months: the sale is after the same calendar day one year later.
function isLongTerm(buyDay, sellDay) {
  const [y, m, d] = buyDay.split("-").map(Number);
  const anniversary = `${y + 1}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return sellDay > anniversary;
}

const r2 = (n) => Math.round(n * 100) / 100;

// orders: [{ symbol, side: "BUY"|"SELL", quantity, price, day: "YYYY-MM-DD", charges, seq }]
// (executed orders only). Returns realised gains for `fy` (or every year when fy is null).
function computeGains(orders, fy = null) {
  const range = fy ? fyRange(fy) : null;
  if (fy && !range) throw new Error("Bad financial year");

  const sorted = orders
    .filter((o) => o.symbol && DAY.test(o.day || "") && o.quantity > 0 && o.price !== null && o.price >= 0)
    .slice()
    // Same day: buys before sells, then by the order's own sequence.
    .sort((a, b) => a.day.localeCompare(b.day) || (a.side === b.side ? (a.seq || 0) - (b.seq || 0) : a.side === "BUY" ? -1 : 1));

  const lots = new Map(); // symbol -> [{ qty, price, day }]
  const sales = [];
  const years = new Set();

  for (const o of sorted) {
    const book = lots.get(o.symbol) || [];
    lots.set(o.symbol, book);
    if (o.side === "BUY") {
      book.push({ qty: o.quantity, price: o.price, day: o.day });
      continue;
    }
    if (o.side !== "SELL") continue;
    years.add(fyOf(o.day));

    let left = o.quantity;
    const parts = [];
    while (left > 1e-9 && book.length) {
      const lot = book[0];
      const take = Math.min(lot.qty, left);
      parts.push({ qty: take, buyDay: lot.day, buyPrice: lot.price });
      lot.qty -= take;
      left -= take;
      if (lot.qty <= 1e-9) book.shift();
    }

    const inRange = !range || (o.day >= range.from && o.day <= range.to);
    if (!inRange) continue;

    for (const p of parts) {
      const proceeds = r2(p.qty * o.price);
      const cost = r2(p.qty * p.buyPrice);
      sales.push({
        symbol: o.symbol,
        quantity: p.qty,
        buyDay: p.buyDay,
        buyPrice: p.buyPrice,
        sellDay: o.day,
        sellPrice: o.price,
        proceeds,
        cost,
        gain: r2(proceeds - cost),
        term: isLongTerm(p.buyDay, o.day) ? "LONG" : "SHORT",
      });
    }
    if (left > 1e-9) {
      sales.push({
        symbol: o.symbol,
        quantity: left,
        buyDay: null,
        buyPrice: null,
        sellDay: o.day,
        sellPrice: o.price,
        proceeds: r2(left * o.price),
        cost: null,
        gain: null,
        term: "UNKNOWN",
      });
    }
  }

  const sum = (term) => r2(sales.filter((s) => s.term === term).reduce((a, s) => a + s.gain, 0));
  const unknown = sales.filter((s) => s.term === "UNKNOWN");
  return {
    fy: fy || null,
    range,
    sales,
    totals: {
      shortTerm: sum("SHORT"),
      longTerm: sum("LONG"),
      proceeds: r2(sales.reduce((a, s) => a + s.proceeds, 0)),
      costUnknownQuantity: unknown.reduce((a, s) => a + s.quantity, 0),
      costUnknownProceeds: r2(unknown.reduce((a, s) => a + s.proceeds, 0)),
    },
    yearsWithSales: [...years].sort().reverse(),
  };
}

module.exports = { computeGains, fyOf, fyRange, isLongTerm };
