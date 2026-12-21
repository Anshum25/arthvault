import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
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
/* [missing line] */
function ReportGenerate({ user_role_type, customers, portfolios }) { return <NotRecovered name="ReportGenerate" />; }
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner helpers of the lost ReportGenerate body
   (they used Axios and the lost report state setters / report_types / report_targets)
function setCustomer(customer) {
        const account_code = customer.account_code
        setAccountCode(account_code);
        getFYears('customer', false, account_code);
    }
// [lines missing]
function setPortfolio(portfolio) {
        const portfolio_id = portfolio.family_portfolio_id;
        setPortfolioID(portfolio_id);
        getFYears('family', portfolio_id, false);
    }
// [lines missing]
function getFYears(report_target, portfolio_id = false, account_code = false) {
        Axios.get(`${REQUEST_BASE_URL}/clientinfo/fyears?client_type=${report_target}&portfolio_id=${portfolio_id}&account_code=${account_code}`).then((response) => {
            const data = response.data;
            console.log(data)
            if (!data.error) {
                setReportYears(data.years);
                setReportYear(data.years[data.years.length - 1]);
            }
            else {
                setReportYears([]);
                setReportYear(false);
            }
        }).catch((err) => {
            console.log(err);
        });
    }
// [lines missing]
*/
function generateReport() { return notRecovered("generateReport"); }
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
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): inner helpers of the lost ReportGenerate body
   (they used Axios and the lost report state setters / report_types / report_targets)
function DownloadReport(report_url) {

        const element = document.createElement("a");
        element.target = "_blank";
        element.href = report_url;
        element.download = "true";
        document.body.appendChild(element);
        element.click();

        setAccountCode(false);
        setReportYears([]);
        setPortfolioID(false);
        setReportType(report_types[0]);
        setReportYear(false);
        setLoading(false);
        setReportTarget(report_targets[0]);
    }
// [lines missing]
function setTarget(report_target) {
        setAccountCode(false);
        setPortfolioID(false);
        setReportType(report_types[0]);
        setReportYear(false);
        setReportYears([]);
        setReportTarget(report_target);
    }
*/

export default ReportGenerate;
