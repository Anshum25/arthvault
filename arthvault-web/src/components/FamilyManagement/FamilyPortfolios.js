import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function FamilyPortfolios() { return <NotRecovered name="FamilyPortfolios" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolios component body; it reads lost state/hooks (searchParams, updateData, setPortfolios, setPortfolio, setLoading) and lost imports (GetCookie, Axios).
function SetPortfolioID(id) {
    searchParams.set("portfolio_id", id);
    setSearchParams(searchParams);
  }
*/
function SetPortfolioID(id) { return notRecovered("FamilyPortfolios.SetPortfolioID"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolios component body; it reads lost state/hooks (searchParams, updateData, setPortfolios, setPortfolio, setLoading) and lost imports (GetCookie, Axios).
function update(refreshPortfolio = true) {
    setUpdateData(!updateData);
    if (refreshPortfolio) setPortfolio(false);
  }
*/
function update(refreshPortfolio = true) { return notRecovered("FamilyPortfolios.update"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost FamilyPortfolios component body; it reads lost state/hooks (searchParams, updateData, setPortfolios, setPortfolio, setLoading) and lost imports (GetCookie, Axios).
function GetFamilyPortfolios() {
    const account_token = GetCookie("token");

    Axios.get(`${REQUEST_BASE_URL}/family?token=${account_token}`)
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          setPortfolios(data.family_portfolios);
          console.log(data);
          setLoading(false);
        } else {
          setPortfolios([]);
          setLoading(false);
        }
      })
      .catch(() => {
        setPortfolios([]);
        setLoading(false);
      });
  }
*/
function GetFamilyPortfolios() { return notRecovered("FamilyPortfolios.GetFamilyPortfolios"); }

export default FamilyPortfolios;
