import { useNavigate } from "react-router-dom";
import Pulse from "../Loader/Pulse";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

// TODO(recovery): local HighLightText helper was lost with this file's header; gap-mode stub.
function HighLightText() { return <NotRecovered name="HighLightText" />; }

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
    ClearSearchBox();
  }

  if (suggestions === undefined) {
    suggestions = [];
  }
  // console.log(suggestions, loading, search);

  if (loading) {
    return (
      <div className="search__loader">
        <Pulse />
        <p>Loading Stocks Please Wait ...</p>
      </div>
    );
  }

  if (Array.isArray(suggestions) && suggestions.length > 0) {
    return (
      <>
        {suggestions.map((s, i) => {
          return (
            <p
              key={`${s.symbol}=${s.code}`}
              onClick={() => {
                OpenSymbol(s.symbol);
              }}
            >
              <span>{s.symbol}</span>
              <HighLightText
                text={s.company}
                query={search}
                customClass="search__highlight"
              />
              <span>{s.exchange.exchange}</span>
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
   Inner handlers of the lost StockSearch component (its state, refs, effects and JSX were lost).
async function GetStockSuggestions() {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      if (search === "") {
        // setLoading(false);
        return [];
      }

      const response = await fetch(
        `${REQUEST_BASE_URL}/stock/${search}/stocks`,
        { signal }
      );
      const data = await response.json();
      //   setLoading(false);

      return data.suggestions;
    }
// [lines missing]
function handleClickOutside(event) {
    if (ref.current && !ref.current.contains(event.target)) {
      setSuggestionOpen(false);
      setSearch("");
      setSuggestion(undefined);
    }
  }
// [lines missing]
function ClearSearchBox() {
    setSearch("");
    setSuggestion([]);
    setSuggestionOpen(false);
  }
*/
async function GetStockSuggestions() { return notRecovered("StockSearch.GetStockSuggestions"); }
function handleClickOutside(event) { return notRecovered("StockSearch.handleClickOutside"); }
function ClearSearchBox() { return notRecovered("StockSearch.ClearSearchBox"); }
