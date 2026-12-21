import Pulse from "../../Loader/Pulse";
import NotRecovered from "../../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function StockSuggestion({
  search,
  loading,
  history,
  suggestions,
  ClearSearchBox,
  handleSelect,
}) {

  function OpenSymbol(symbol) {
    handleSelect(symbol);
    ClearSearchBox(symbol);
  }

  if (suggestions === undefined) {
    suggestions = [];
  }

  if (loading) {
    return (
      <div className="search__loader">
        <Pulse />
        <p>Loading Users informations Please Wait ...</p>
      </div>
    );
  }

  if (Array.isArray(suggestions) && suggestions.length > 0) {
    return (
      <>
        {suggestions.map((s, i) => {
          return (
            <p
              key={`${s.pan}=${s.name}=${s.account_code}`}
              onClick={() => {
                OpenSymbol(s);
              }}
            >
              <span
                title={`${s.pan} - ${s.name}`}
              >{`${s.pan} - ${s.name}`}</span>
            </p>
          );
        })}
      </>
    );
  } else {
    return (
      <div className="search__loader">
        {search.length === 0 ? (
          <>
            <Pulse />
            <p>No recent searches</p>
            <p>Hit Me...</p>
          </>
        ) : (
          <p>
            No result for &nbsp;<strong>'{search.toUpperCase()}'</strong>
          </p>
        )}
      </div>
    );
  }
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handlers of the lost MFUserSearch component (its state, refs, effects and JSX were lost).
  // [lines missing]
async function GetStockSuggestions() {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      if (search === "") {
        return [];
      }

      const response = await fetch(
        `${REQUEST_BASE_URL}/admin/orders-management/mf/search-user/${search}?token=${admin_tocken}`,
        {
          signal,
        }
      );
      const data = await response.json();

      return data.data;
    }
  // [lines missing]
function handleClickOutside(event) {
    if (ref.current && !ref.current.contains(event.target)) {
      setSuggestionOpen(false);
      //   setSearch("");
      //   setSuggestion(undefined);
    }
  }
  // [lines missing]
function ClearSearchBox(symbol) {
    setSearchedValue(`${symbol.pan} - ${symbol.name}`);
    setSearch("");
    // setSuggestion([]);
    setSuggestionOpen(false);
  }
*/
function MFUserSearch() { return <NotRecovered name="MFUserSearch" />; }

export default MFUserSearch;
