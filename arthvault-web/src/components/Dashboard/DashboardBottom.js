import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function ClientSearch({ customers }) { return notRecovered("ClientSearch"); }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost ClientSearch component body; uses its lost Axios import and
   lost state setters setLoading / setCustomer.
function GetCustomer(account_code) {
    setLoading(true);
    Axios.get(
      `${REQUEST_BASE_URL}/clientinfo/accountdetails?account_code=${account_code}`
    )
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          setCustomer(data.data);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });
  }
*/
function GetCustomer(account_code) { return notRecovered("ClientSearch.GetCustomer"); }

function DashboardBottom() { return <NotRecovered name="DashboardBottom" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   Nested inside the lost DashboardBottom component body; uses its lost Axios import,
   lost local account_token and lost state setter setCustomers.
function getMACustomers() {
    Axios.get(`${REQUEST_BASE_URL}/portfolio/customers?token=${account_token}`)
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
*/
function getMACustomers() { return notRecovered("DashboardBottom.getMACustomers"); }

export default DashboardBottom;
