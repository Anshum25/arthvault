import NotRecovered from "../../../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner helper of PerformanceAnalytics.
   Its imports (Axios, ...), state (loading, industry, marketCap), effects and render were lost.
  // [4 lines missing]
function GetSectorMarketData() {
    const { account_code } = customer;
    Axios.post(`${REQUEST_BASE_URL}/sector?account_code=${account_code}`, {
      portfolioName: portfolio,
    }).then((response) => {
      const data = response.data;
      setLoading(false);
      setIndustry(data.industryTable);
      setMarketCap(data.marketCapTable);
    });
  }
*/
function PerformanceAnalytics({ customer, portfolio, hide }) { return <NotRecovered name="PerformanceAnalytics" />; }

export default PerformanceAnalytics;
