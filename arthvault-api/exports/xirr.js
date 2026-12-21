function xnpv(rate, cashflows) {
  const t0 = cashflows[0].when;
  return cashflows.reduce((acc, cf) => {
    const diff = (cf.when - t0) / (1000 * 60 * 60 * 24);
    return acc + cf.amount / Math.pow(1 + rate, diff / 365);
  }, 0);
}

function xirr(cashflows, guess = 0.1) {
  const eps = 1e-6;
  const maxIter = 100;
  let rate = guess;

  for (let i = 0; i < maxIter; i++) {
    const x0 = xnpv(rate, cashflows);
    const x1 = xnpv(rate + eps, cashflows);
    const derivative = (x1 - x0) / eps;
    const newRate = rate - x0 / derivative;

    if (Math.abs(newRate - rate) <= eps) return newRate;
    rate = newRate;
  }

  throw new Error("XIRR did not converge");
}

module.exports = xirr;
