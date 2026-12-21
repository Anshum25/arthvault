import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function NewFamilyPortfolio({ close = () => { }, update = () => { } }) { return <NotRecovered name="NewFamilyPortfolio" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost NewFamilyPortfolio component body; it reads lost state (portfolio, setError, setLoading) and lost imports (GetCookie, Axios, Alert, success_config, error_config).
function AddPortfolio() {

        setLoading(true);
        setTimeout(() => {
            if (portfolio === '') {
                setError('Please enter portfolio name');
            }
            else {

                const account_token = GetCookie('token');
                Axios.post(`${REQUEST_BASE_URL}/family?token=${account_token}`, { portfolio_name: portfolio }).then((response) => {
                    const data = response.data;
                    if (!data.error) {
                        setError('');
                        update();
                        close();
                        Alert({
                            TitleText: 'Family Portfolio Added',
                            Message: 'Portfolio added successfully',
                            ...success_config
                        });
                    }
                    else {
                        setError('');
                        if (data.portfolio_exists) {
                            Alert({
                                TitleText: 'Warning',
                                Message: 'Portfolio already exists in your account',
                                ...error_config
                            })
                        }
                        else {
                            Alert({
                                TitleText: 'Warning',
                                Message: 'Something went wrong while adding portfolio',
                                ...error_config
                            })
                        }
                    }
                }).catch((err) => {
                    setError('');
                    Alert({
                        TitleText: 'Warning',
                        Message: 'Something went wrong while adding portfolio',
                        ...error_config
                    })
                })
            }

            setLoading(false);

        }, 500);
    }
*/
function AddPortfolio() { return notRecovered("NewFamilyPortfolio.AddPortfolio"); }

export default NewFamilyPortfolio;
