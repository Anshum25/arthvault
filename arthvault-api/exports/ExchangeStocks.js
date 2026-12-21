// Not recovered: original file was lost. Gap-mode stubs; rebuild here.
// Imported as the whole module (an array of stocks) by api/StocksToWatch/index.js.
// WARNING: getStocks() in api/StocksToWatch/index.js loops until it has picked 10
// distinct entries, so it never finishes while this list has fewer than 10 entries.
// That route needs a guard (or this list repopulated) before it is exposed.

// TODO(recovery): data lost; repopulate
const ExchangeStocks = [];

module.exports = ExchangeStocks;
