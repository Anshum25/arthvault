// Not recovered: original file was lost. Gap-mode stubs; rebuild here.
// INDEX_STOCKS: list of index entries; api/Common/GetStockConfig.js reads
//   s.name, s.index, s.token, s.code from each entry. api/Common/index.js returns it as-is.
// DEFAULT_INDEX_STOCKS: fallback rows returned by api/ClientInfo/GetIndices.js when a
//   user has no rows in frontend_user_indices (rows shaped like { index, orderno }).

// TODO(recovery): data lost; repopulate
const INDEX_STOCKS = [];

// TODO(recovery): data lost; repopulate
const DEFAULT_INDEX_STOCKS = [];

module.exports = { INDEX_STOCKS, DEFAULT_INDEX_STOCKS };
