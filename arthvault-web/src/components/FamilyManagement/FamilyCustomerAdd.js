import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function FamilyCustomerAdd({ portfolio, close = () => { }, update = () => { } }) { return <NotRecovered name="FamilyCustomerAdd" />; }
function SendOTP() { return notRecovered("SendOTP"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyCustomerAdd component body; it reads lost state (otp, accountOTP, customer, family_portfolio_id, setOtpError, setLoading) and lost imports (GetCookie, Axios, Alert, success_config, error_config).
function AddAccount() {
        setLoading(true);
        setTimeout(() => {
            if (otp.trim() === '') {
                setOtpError('Please enter one time password (OTP)');
                setLoading(false);
                return;
            }
            else if (otp != accountOTP) {
                setOtpError('Please enter correct one time password (OTP)');
                setLoading(false);
                return;
            }
            else {
                const account_token = GetCookie('token');
                const customer_code = customer.account_code;
                Axios.post(`${REQUEST_BASE_URL}/family/addcustomer?token=${account_token}`, {
                    portfolio_id: family_portfolio_id,
                    portfolio_customer: customer_code
                }).then((response) => {
                    const data = response.data;
                    if (!data.error) {
                        Alert({
                            TitleText: 'Customer Added',
                            Message: 'Customer successfully added to portfolio',
                            ...success_config
                        });
                        setLoading(false);
                        update(true);
                        close();
                    }
                    else {
                        Alert({
                            TitleText: 'Warning',
                            Message: 'Something went wrong while adding the customer. Please try again later',
                            ...error_config
                        });
                        setLoading(false);
                    }
                }).catch((error) => {
                    Alert({
                        TitleText: 'Warning',
                        Message: 'Something went wrong while adding the customer. Please try again later',
                        ...error_config
                    });
                    setLoading(false);
                })
            }
        }, 1000);
    }
*/
function AddAccount() { return notRecovered("FamilyCustomerAdd.AddAccount"); }

export default FamilyCustomerAdd;
