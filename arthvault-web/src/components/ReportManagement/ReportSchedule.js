import NotRecovered from "../NotRecovered/NotRecovered";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
function ReportSchedule({ scheduled, setScheduler, setScheduled }) { return <NotRecovered name="ReportSchedule" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): ReportSchedule inner functions
   These were inner functions of the ReportSchedule component (stubbed above); they use its lost
   state (setSchedule, setLoading) and props (setScheduled), plus GetCookie, Axios and Alert imports.
// [lines missing]
function GetSchedule() {
    const account_token = GetCookie("token");
    Axios.get(
      `${REQUEST_BASE_URL}/reports/schedule?token=${account_token}`
    ).then((response) => {
      const data = response.data;
      if (!data.error) {
        setSchedule(data.data);
      }
      setLoading(false);
    });
  }
// [lines missing]
function DeleteSchedule(report_id, callback) {
    if (!report_id) {
      callback();
      return;
    }

    const account_token = GetCookie("token");
    Axios.delete(
      `${REQUEST_BASE_URL}/reports/schedule?report_id=${report_id}&token=${account_token}`
    )
      .then((response) => {
        const data = response.data;
        if (!data.error) {
          Alert({
            TitleText: "Report Schedule Delete",
            Message: "The report schedule has been deleted successfully",
            BandColor: "#470985",
            AutoClose: {
              Active: true,
              Line: true,
              LineColor: "#470985",
              Time: 3,
            },
          });
          callback();
          setScheduled(Math.floor(Math.random() * 1000));
        } else {
          Alert({
            TitleText: "Warning",
            Message: "Something went wrong while deleting the report schedule",
            BandColor: "#E51A4B",
            AutoClose: {
              Active: true,
              Line: true,
              LineColor: "#E51A4B",
              Time: 3,
            },
          });
          callback();
        }
      })
      .catch((error) => {
        Alert({
          TitleText: "Warning",
          Message: "Something went wrong while deleting the report schedule",
          BandColor: "#E51A4B",
          AutoClose: {
            Active: true,
            Line: true,
            LineColor: "#E51A4B",
            Time: 3,
          },
        });
        callback();
      });
  }
*/

export default ReportSchedule;
