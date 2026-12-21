import moment from "moment";
import NotRecovered from "../NotRecovered/NotRecovered";
function ReportScheduleRow({ DEVICE_SIZE, data, show, DeleteSchedule }) { return <NotRecovered name="ReportScheduleRow" />; }

// Pure helpers that survived from inside ReportScheduleRow (no component state used).
function GetReportDate(date) {
    return moment(date).format("DD/MM/YYYY");
  }

function GetReportType(type) {
    if (type === "factsheet") return "Factsheet";
    if (type === "gainloss") return "Gain & Loss";
    return "-";
  }

function GetReportFrequency(frequency) {
    if (frequency === "daily") return "Daily";
    if (frequency === "weekly") return "Weekly";
    if (frequency === "monthly") return "Monthly";
    return "-";
  }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding): ReportScheduleRow inner function
   DeleteReport was an inner function of the ReportScheduleRow component (stubbed above); it uses the
   DeleteSchedule prop and the shared ConfirmBox helper (CustomComponents/ConfirmBox, lost).
function DeleteReport(report_id) {
    ConfirmBox({
      title: "Delete Report Schedule",
      description: (
        <>
          Are you sure you want to delete the report schedule? Keep in mind that
          by doing so, you will no longer receive the reports.
        </>
      ),
      properties: [
        {
          id: "2",
          label: "Delete",
          color: "#192b40",
          bgColor: "#ffffff",
          handleFunction: DeleteSchedule,
          functionArgs: [report_id],
        },
      ],
      cancel: true,
    });
  }
*/

export default ReportScheduleRow;
