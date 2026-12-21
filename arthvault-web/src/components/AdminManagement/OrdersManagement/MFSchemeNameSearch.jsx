import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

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
        <p>Loading Mutual Funds Please Wait ...</p>
      </div>
    );
  }

  if (Array.isArray(suggestions) && suggestions.length > 0) {
    return (
      <>
        {suggestions.map((s, i) => {
          return (
            <p
              key={`${s.ISIN}=${s.Scheme_Type}=${s.Scheme_Code}=${s.Unique_No}`}
              onClick={() => {
                OpenSymbol(s);
              }}
            >
              {/* <span>{s.ISIN}</span> */}
              {/* <HighLightText
                text={s.Scheme_Name}
                query={search}
                customClass="search__highlight"
              /> */}
              <span>{s.Scheme_Name}</span>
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
   Inner handlers of the lost MFSchemeNameSearch component (its state, refs, effects and JSX were lost).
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
        `${REQUEST_BASE_URL}/admin/orders-management/mf/search/${search}?token=${admin_tocken}`,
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
    setSearchedValue(symbol.Scheme_Name);
    setSearch("");
    // setSuggestion([]);
    setSuggestionOpen(false);
  }
*/
function MFSchemeNameSearch() { return <NotRecovered name="MFSchemeNameSearch" />; }

export default MFSchemeNameSearch;
