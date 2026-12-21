import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

class HighLightText extends React.PureComponent {
  constructor(props) {
    super(props);
  }

  render() {
    const text = this.props.text;
    const query = this.props.query;
    const customClass = this.props.customClass;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return (
      <span>
        {" "}
        {parts.map((part, i) => (
          <span
            key={i}
            className={
              part.toLowerCase() === query.toLowerCase() ? `${customClass}` : ""
            }
          >
            {part.toUpperCase()}
          </span>
        ))}{" "}
      </span>
    );
    // return <span>{text}</span>
  }
}

function StockSuggestion({
  search,
  loading,
  history,
  suggestions,
  ClearSearchBox,
}) { return notRecovered("StockSuggestion"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of StockSuggestion; depends on lost navigate (useNavigate) and the ClearSearchBox prop.
function OpenSymbol(symbol) {
    navigate(`/account/strategy/stock?symbol=${symbol}`);
    ClearSearchBox();
  }
*/
function OpenSymbol(symbol) { return notRecovered("StockSuggestion.OpenSymbol"); }

function Header({ is_visible, setAccountCode, account_info }) { return <NotRecovered name="Header" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner function of Header; depends on lost state (setLoading, search, searchTab).
async function GetStockSuggestions() {
      setLoading(false);
      if (search === "") return [];

      const type_object = {
        stocks: "stocks",
        futures: "fut",
        call: "ce",
        put: "pe",
      };

      const type = type_object[searchTab];
      const response = await fetch(
        `${REQUEST_BASE_URL}/stock/${search}/${type}`
      );
      const data = await response.json();
      return data.suggestions;
    }
*/
async function GetStockSuggestions() { return notRecovered("Header.GetStockSuggestions"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of Header; depends on lost ref and state setters (setSuggestionOpen, setSearch, setSuggestion).
function handleClickOutside(event) {
    if (ref.current && !ref.current.contains(event.target)) {
      setSuggestionOpen(false);
      setSearch("");
      setSuggestion(undefined);
    }
  }
*/
function handleClickOutside(event) { return notRecovered("Header.handleClickOutside"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Inner handler of Header; depends on lost state setters (setSearch, setSuggestion, setSuggestionOpen).
function ClearSearchBox() {
    setSearch("");
    setSuggestion([]);
    setSuggestionOpen(false);
  }
*/
function ClearSearchBox() { return notRecovered("Header.ClearSearchBox"); }

export default Header;
