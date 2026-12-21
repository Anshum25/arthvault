import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { notRecovered } from "../NotRecovered/NotRecovered";
import ServerRequest from "../../exports/ServerRequest";
import { DeleteCookie } from "../../exports/CookieManagement";
import ThemeToggle from "../CustomComponents/ThemeToggle";
import "../../css/Dashboard.css";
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

// Rebuilt header: current page title, signed-in account and logout. The original's stock search,
// account switcher and notifications were lost (see the fragments in this file and HeaderOptions.js).
const SESSION_COOKIES = ["token", "role", "advisor", "app", "auth_token"];

function PageTitle(pathname, menuRolesArray) {
  const segment = (pathname.split("/account/")[1] || "").split("/")[0];
  for (const group of menuRolesArray || []) {
    for (const option of group.options || []) {
      if (String(option.path || "").split("/")[0] === segment) return option.title;
    }
  }
  return "";
}

function Header({ is_visible, account_info, menuRolesArray }) {
  const navigate = useNavigate();
  const { pathname = "" } = useLocation();
  const [leaving, setLeaving] = useState(false);

  if (!is_visible) return null;

  const info = account_info && !account_info.error ? account_info.data || {} : {};
  const title = PageTitle(pathname, menuRolesArray);

  async function Logout() {
    setLeaving(true);
    // Clears the server-side app-login flag and the session cookies; continue locally regardless.
    await ServerRequest({ method: "POST", url: "/access/logout", data: {} });
    SESSION_COOKIES.forEach(DeleteCookie);
    navigate("/login", { replace: true });
  }

  return (
    <header className="av-header">
      <h1 className="av-header__title">{title}</h1>
      <div className="av-header__right">
        <div className="av-header__user">
          <span className="av-header__name">{info.name || "Signed in"}</span>
          <span className="av-header__meta">
            {info.account_code || ""}
            {info.role_type ? ` · ${String(info.role_type).toLowerCase()}` : ""}
          </span>
        </div>
        <ThemeToggle />
        <button type="button" className="db-btn" onClick={Logout} disabled={leaving}>
          {leaving ? "Logging out…" : "Log out"}
        </button>
      </div>
    </header>
  );
}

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
