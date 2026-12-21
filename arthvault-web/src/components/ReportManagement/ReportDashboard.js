import NotRecovered from "../NotRecovered/NotRecovered";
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
/* [missing line] */
/* [missing line] */
function ReportDashboard({ menu }) { return <NotRecovered name="ReportDashboard" />; }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner helpers of the lost ReportDashboard body
   (they used Axios and the lost customers/portfolios state setters)
function getCustomerDetails(account_token) {
    Axios.get(
      `${REQUEST_BASE_URL}/clientinfo/swiftaccount?token=${account_token}`
    )
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          const customer = data.data;
          setCustomers([customer]);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
// [lines missing]
function getMACustomers(account_token) {
    Axios.get(`${REQUEST_BASE_URL}/portfolio/all_customers?token=${account_token}`)
      .then((response) => {
        const data = response.data;
        // console.log(data)
        if (!data.error) {
          setCustomers(data.customers);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
// [lines missing]
function getFamilyPortfolios(account_token) {
    Axios.get(`${REQUEST_BASE_URL}/family?token=${account_token}`)
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          let family_portfolios = data.family_portfolios;
          family_portfolios = family_portfolios.map((f) => {
            return {
              family_portfolio_id: f.family_portfolio_id,
              name: f.family_portfolio_name,
              family_portfolio_customers: f.family_portfolio_customers,
            };
          });
          setPortfolios(family_portfolios);
        } else {
          setPortfolios([]);
        }
      })
      .catch(() => {
        setPortfolios([]);
      });
  }
*/

export default ReportDashboard;
