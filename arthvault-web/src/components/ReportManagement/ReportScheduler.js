import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
function ReportScheduler({ user_role_type, customers, portfolios, setScheduler, setScheduled }) { return <NotRecovered name="ReportScheduler" />; }

// Pure helpers that survived from inside ReportScheduler (no component state used).
function getReportType(report_type) {
        if (report_type === 'Factsheet Statement') {
            return 'factsheet';
        }
        else {
            return 'gainloss';
        }
    }

function getReportFrequency(report_frequency) {
        if (report_frequency === 'Daily')
        {
            return 'daily';
        }
        else if (report_frequency === 'Weekly') {
            return 'weekly';
        }
        else {
            return 'monthly';
        }
    }

function getReportTarget(report_target) {
        if (report_target === 'Individual Customer') {
            return 'customer';
        }
        else {
            return 'family';
        }
    }

function scheduleReport() { return notRecovered("scheduleReport"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): ReportScheduler inner functions
   These were inner functions of the ReportScheduler component (stubbed above); they use its lost
   state (setAccountCode, setPortfolioID, setReportType, setReportFrequency) and lost constants
   (report_types, report_frequencies), plus the setScheduler prop.
function setCustomer(customer) {
        setAccountCode(customer.account_code);
    }
// [lines missing]
function setPortfolio(portfolio) {
        const portfolio_id = portfolio.family_portfolio_id;
        setPortfolioID(portfolio_id);
    }
// [lines missing]
function closeScheduler() {
        setAccountCode(false);
        setReportType(report_types[0]);
        setReportFrequency(report_frequencies[0]);
        setScheduler(false);
    }
*/

export default ReportScheduler;
