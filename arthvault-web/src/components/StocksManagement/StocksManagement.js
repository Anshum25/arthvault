import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
import ServerRequest from "../../exports/ServerRequest";
import useQueryParams from "../../hooks/useQueryParams";
import useStockInfo from "../../hooks/useStockInfo";
import Spinner from "../Loader/Spinner";
import StockChart from "./StockChart";
import StockFeed from "./StockFeed";
import StockFooter from "./StockFooter";

function formatDate(pubDate) {
    const today = new Date();
    const newsDate = new Date(pubDate);
    const diffTime = Math.abs(today - newsDate);
    const diffSeconds = Math.floor(diffTime / 1000);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffSeconds < 60) {
      return `${diffSeconds} second${diffSeconds !== 1 ? "s" : ""} ago`;
    } else if (diffMinutes < 60) {
      return `${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
    } else if (diffDays === 1) {
      return "1 day ago";
    } else if (diffDays < 30) {
      return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
    } else if (diffDays < 365) {
      const diffMonths = Math.floor(diffDays / 30);
      return `${diffMonths} month${diffMonths !== 1 ? "s" : ""} ago`;
    } else {
      const diffYears = Math.floor(diffDays / 365);
      return `${diffYears} year${diffYears !== 1 ? "s" : ""} ago`;
    }
  }

// TODO(recovery): body lost; kept as a gap (its arguments and endpoint are unknown).
// eslint-disable-next-line no-unused-vars
async function SnapShotRequest() { return notRecovered("SnapShotRequest"); }

// Resolve the exchange name and the exchange-specific code of a stock.
function GetExchangeCode(stock_info) {
  const { nse_code, bse_code, exchange } = stock_info || {};
  const exchange_name = exchange && exchange.exchange;
  if (!exchange_name) return false;
  const code = exchange_name === "NSE" ? nse_code : bse_code;
  if (!code) return false;
  return { exchange_name, code };
}

// Rebuilt shell of the /stocks page. The stock is selected with ?symbol=<SYMBOL>
// (same convention as /account/strategy/stock?symbol=...).
function StocksManagement() {
  const navigate = useNavigate();
  const { symbol = "" } = useQueryParams();
  const { loading, stock_info } = useStockInfo(symbol);

  const [targets, setTargets] = useState(undefined);
  const [news, setNews] = useState(undefined);
  const [feedModal, setFeedModal] = useState(false);

  useEffect(() => {
    if (!stock_info) return;
    setTargets(undefined);
    setNews(undefined);
    // Ignore responses that arrive after the stock changed or the page unmounted.
    let active = true;
    const isActive = () => active;
    GetTargets(isActive);
    GetNews(isActive);
    return () => {
      active = false;
    };
  }, [stock_info]);

  async function GetTargets(isActive) {
    const info = GetExchangeCode(stock_info);
    if (!info) {
      setTargets(false);
      return;
    }
    const { exchange_name, code } = info;

    try {
      const response = await ServerRequest({
        url: `/detailed_view/technical/${exchange_name}/${code}`,
        method: "get",
      });
      if (!isActive()) return;

      if (response && response.server_error) {
        navigate("/404", { state: { errorMessage: response.message } });
        return;
      }
      if (response && response.status === "success") {
        setTargets(response.targets || false);
      } else {
        setTargets(false);
      }
    } catch (e) {
      if (isActive()) setTargets(false);
    }
  }

  async function GetNews(isActive) {
    const info = GetExchangeCode(stock_info);
    if (!info) {
      setNews(false);
      return;
    }
    const { code } = info;

    try {
      const response = await ServerRequest({
        url: `/feeds?symbol=${code}`,
        method: "get",
      });
      if (!isActive()) return;

      if (response && response.server_error) {
        navigate("/404", { state: { errorMessage: response.message } });
        return;
      }
      if (response && Array.isArray(response.data) && response.data.length > 0 && !response.error) {
        const newsData = response.data.slice(0, 200).map((item) => {
          return {
            news: item.title,
            source: item.source && item.source._,
            date: formatDate(item.pubDate),
            link: item.link,
          };
        });
        setNews(newsData);
      } else {
        setNews(false);
      }
    } catch (e) {
      if (isActive()) setNews(false);
    }
  }

  if (symbol === "") {
    return (
      <div className="swift-stock-management">
        <div className="swift-stock-management-case">
          <p className="swift-stock-management-case-header">No stock selected</p>
          <p>Open this page with a stock symbol, e.g. /stocks?symbol=RELIANCE</p>
        </div>
        <StockFooter />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="swift-stock-management">
        <Spinner size={40} />
      </div>
    );
  }

  if (!stock_info) {
    return (
      <div className="swift-stock-management">
        <div className="swift-stock-management-case">
          <p className="swift-stock-management-case-header">
            No data found for '{symbol.toUpperCase()}'
          </p>
        </div>
        <StockFooter />
      </div>
    );
  }

  const exchange_name = stock_info.exchange && stock_info.exchange.exchange;
  const title = stock_info.display_name || stock_info.name || stock_info.symbol || symbol;

  return (
    <div className="swift-stock-management">
      {/* TODO(recovery): StockHeader.jsx and StockSearch.jsx lost their component bodies/exports. */}
      <NotRecovered name="StockHeader" />

      <div className="swift-stock-management-case">
        <p className="swift-stock-management-case-header">{title}</p>
        <p>
          {stock_info.symbol || symbol}
          {exchange_name ? ` - ${exchange_name}` : ""}
        </p>
      </div>

      {/* StockChartContainer.jsx has no export; use the surviving StockChart header + feed. */}
      <div className="swift-stock-management-chart-feed-wrapper">
        <StockChart />
        <StockFeed
          newsData={news || []}
          openFeedModal={() => setFeedModal(true)}
          isVisible={true}
        />
      </div>

      {feedModal && (
        <div className="swift-stock-management-case">
          <NotRecovered name="StockFeedModal" />
          <div className="swift-stock-management-detail-right-btn right">
            <button onClick={() => setFeedModal(false)}>Close</button>
          </div>
        </div>
      )}

      <div className="swift-stock-management-case">
        <p className="swift-stock-management-case-header">Targets</p>
        {targets === undefined ? (
          <p>Loading...</p>
        ) : targets ? (
          // TODO(recovery): the targets view was lost; response shape unknown.
          <NotRecovered name="StockTargets" />
        ) : (
          <p>No targets available</p>
        )}
      </div>

      {/* TODO(recovery): StockIncome / StockBalance / StockCash lost their components (only convertNumber helpers survive). */}
      <NotRecovered name="StockIncome" />
      <NotRecovered name="StockBalance" />
      <NotRecovered name="StockCash" />

      <StockFooter />
    </div>
  );
}

export default StocksManagement;
