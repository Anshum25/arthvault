import NotRecovered from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Component state/props setup lost (setLoading, portfolio_name, setError, family_portfolio_id; imports of GetCookie, Axios, Alert, error_config).
   Inner handler of RenameFamilyPortfolio:
// [lines missing]
function RenamePortfolio() {

        setLoading(true);
        setTimeout(() => {
            if (portfolio_name === '') {
                setError('Please enter portfolio name');
            }
            else {

                const account_token = GetCookie('token');
                Axios.post(`${REQUEST_BASE_URL}/family/renameportfolio?token=${account_token}`, { portfolio_id: family_portfolio_id, portfolio_name: portfolio_name }).then((response) => {
                    const data = response.data;
                    if (!data.error) {
                        setError('');
                        update();
                        close();
                        Alert({
                            TitleText: 'Family Portfolio Renamed',
                            Message: 'Portfolio renamed successfully',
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
                    }
                    else {
                        setError('');
                        if (data.exists) {
                            Alert({
                                TitleText: 'Warning',
                                Message: 'Portfolio already exists in your account',
                                ...error_config
                            })
                        }
                        else {
                            Alert({
                                TitleText: 'Warning',
                                Message: 'Something went wrong while renaming portfolio',
                                ...error_config
                            })
                        }
                    }
                }).catch((err) => {
                    setError('');
                    Alert({
                        TitleText: 'Warning',
                        Message: 'Something went wrong while renaming portfolio',
                        ...error_config
                    })
                })
            }

            setLoading(false);

        }, 500);
    }
*/
function RenameFamilyPortfolio({ portfolio, close = () => { }, update = () => { } }) { return <NotRecovered name="RenameFamilyPortfolio" />; }

export default RenameFamilyPortfolio;
