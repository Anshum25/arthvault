import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function FamilyPortfolioDetails({ portfolio, setRenameOpen, setCustomerOpen, update = () => { } }) { return <NotRecovered name="FamilyPortfolioDetails" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function GetPortfolioData() {
        setLoading(true);
        const account_token = GetCookie('token');

        Axios.get(
            selectedCustomers.length > 0 ? `${REQUEST_BASE_URL}/family/portfolio?account_codes=${selectedCustomers.toString()}&include_self_account=${includeSelfAccount}&token=${account_token}`
                : `${REQUEST_BASE_URL}/family/portfolio?portfolio_id=${family_portfolio_id}&include_self_account=${includeSelfAccount}&token=${account_token}`
        ).then((response) => {

            const data = response.data ? response.data : response;
            if (!data.error) {
                const { portfolioData, sum } = data.portfolio || data;
                setPortfolioDetails({ ...sum, originalValue: sum.lastValueSum });
                setPortfolioData(portfolioData);
                setLoading(false);
            }
            else {
                setPortfolioDetails(false);
                setPortfolioData(false);
                setLoading(false);
            }
        }).catch(() => {
            setPortfolioDetails(false);
            setPortfolioData(false); setLoading(false);
        });
    }
*/
function GetPortfolioData() { return notRecovered("FamilyPortfolioDetails.GetPortfolioData"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
async function GetClientInfo() {
        const role = user_role_type === "CUSTOMER" ? "customer" : "superuser";
        const response = await fetch(`${REQUEST_BASE_URL}/clientinfo/${role}?token=${account_token}`);
        const data = await response.json();
        console.log(data)
        if (data.error) throw new Error(data.message || "Failed to fetch client info");
        setClientName(prev => ({
            ...prev,
            customer_account_code: data.account_data.account_code,
            customer_name: data.account_data.name
        }));

    }
*/
async function GetClientInfo() { return notRecovered("FamilyPortfolioDetails.GetClientInfo"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function GetSectorData() {
        const account_token = GetCookie('token');

        const url = selectedCustomers.length > 0
            ? `${REQUEST_BASE_URL}/family/sector?account_codes=${selectedCustomers.toString()}&include_self_account=${includeSelfAccount}&token=${account_token}`
            : `${REQUEST_BASE_URL}/family/sector?portfolio_id=${family_portfolio_id}&include_self_account=${includeSelfAccount}&token=${account_token}`;

        Axios.get(url)
            .then((response) => {
                const sectorData = response?.data?.data?.sector ? response?.data?.data?.sector : response?.data?.data

                setSectorData(sectorData);
                console.log("Sector data:", sectorData);
            })
            .catch((err) => {
                console.error("Failed to fetch sector data:", err);
                setSectorData([]);
            });
    }
*/
function GetSectorData() { return notRecovered("FamilyPortfolioDetails.GetSectorData"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function DeletFamilyPortfolio(callback) {
        const account_token = GetCookie('token');

        Axios.delete(`${REQUEST_BASE_URL}/family?portfolio_id=${family_portfolio_id}&token=${account_token}`).then((response) => {
            const data = response.data;
            if (!data.error) {
                Alert({
                    TitleText: 'Family Portfolio Deleted',
                    Message: 'Portfolio deleted successfully',
                    Band: true,
                    BandColor: '#67D098',
                    BoxColor: '#ffffff',
                    TextColor: '#000000',
                    AutoClose: {
                        Active: true,
                        Line: true,
                        LineColor: '#67D098',
                        Time: 3
                    }
                });
                update(true);
                callback();
            }
            else {
                Alert({
                    TitleText: 'Warning',
                    Message: 'Something went wrong while deleting the portfolio',
                    ...error_config
                })
                callback();
            }
        }).catch(() => {
            Alert({
                TitleText: 'Warning',
                Message: 'Something went wrong while deleting the portfolio',
                ...error_config
            })
            callback();
        });
    }
*/
function DeletFamilyPortfolio(callback) { return notRecovered("FamilyPortfolioDetails.DeletFamilyPortfolio"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function DeleteFamilyCustomer(portfolio_customer, callback) {

        if (!portfolio_customer) {
            callback();
            return;
        };

        const account_token = GetCookie('token');

        Axios.post(`${REQUEST_BASE_URL}/family/deletecustomer?token=${account_token}`, {
            portfolio_id: family_portfolio_id,
            portfolio_customer: portfolio_customer
        }).then((response) => {
            const data = response.data;
            if (!data.error) {
                Alert({
                    TitleText: 'Customer Removed',
                    Message: 'Customer successfully removed from portfolio',
                    Band: true,
                    BandColor: '#67D098',
                    BoxColor: '#ffffff',
                    TextColor: '#000000',
                    AutoClose: {
                        Active: true,
                        Line: true,
                        LineColor: '#67D098',
                        Time: 3
                    }
                });
                setPortfolioFlag(!portfolioFlag);
                callback();
                update(true);
            }
            else {
                Alert({
                    TitleText: 'Warning',
                    Message: 'Something went wrong while removing the customer',
                    ...error_config
                })
                callback();
            }
        }).catch(() => {
            Alert({
                TitleText: 'Warning',
                Message: 'Something went wrong while removing the customer',
                ...error_config
            })
            callback();
        });
    }
*/
function DeleteFamilyCustomer(portfolio_customer, callback) { return notRecovered("FamilyPortfolioDetails.DeleteFamilyCustomer"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function SetIndividualPrice(index, value) {
        if (value && value !== undefined && index < portfolioData.length) {
            const data = portfolioData;
            data[index]['CurrentPrice'] = value;
            setPortfolioData([...data]);
        }
    }
*/
function SetIndividualPrice(index, value) { return notRecovered("FamilyPortfolioDetails.SetIndividualPrice"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolioDetails component body; it reads lost state/props (selectedCustomers, includeSelfAccount, family_portfolio_id, portfolioData, portfolioDetails, portfolioFlag, user_role_type, account_token and their setters) and lost imports (GetCookie, Axios, Alert, error_config).
function CalculateReturns() {

        if (!portfolioData || portfolioData.length === 0 || !portfolioDetails) return;

        const { costValueSum, macCash, originalValue } = portfolioDetails;

        let current_value_sum = 0;
        portfolioData.forEach((p) => {
            current_value_sum += (p['Quantity'] * p['CurrentPrice']);
        });

        const final_portfolio_value = current_value_sum + parseFloat(macCash);

        const profit_loss = final_portfolio_value - costValueSum;
        const current_returns = (profit_loss * 100) / costValueSum;

        const today_profit_loss = current_value_sum - parseFloat(originalValue);
        const today_returns = parseFloat((100 * today_profit_loss) / current_value_sum);

        setPortfolioDetails({
            ...portfolioDetails,
            portfolioValue: final_portfolio_value,
            profitLoss: profit_loss,
            totalReturnSum: current_returns,
            todayProfitLoss: today_profit_loss,
            todayReturns: today_returns
        });

    }
*/
function CalculateReturns() { return notRecovered("FamilyPortfolioDetails.CalculateReturns"); }

export default FamilyPortfolioDetails;
