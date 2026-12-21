import NotRecovered from "../../NotRecovered/NotRecovered";
import { notRecovered } from "../../NotRecovered/NotRecovered";
import { Alert } from "../../Body/CustomChartComponents/CustomAlert/CustomAlert";
// [lines missing] (10 lines lost here, most likely imports)

function DisplayMessage(title, message) {
  Alert({
    TitleText: title,
    Message: message,
    Band: true,
    BandColor: "#67D098",
    BoxColor: "#ffffff",
    TextColor: "#000000",
    AutoClose: {
      Active: true,
      Line: true,
      LineColor: "#67D098",
      Time: 3,
    },
  });
}

function UploadTrades({ closeUpload, updateCount }) { return <NotRecovered name="UploadTrades" />; }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   closePopup was nested inside UploadTrades() and used its lost `file` state and the
   closeUpload prop.

function UploadTrades({ closeUpload, updateCount }) {
  // [lines missing] (44 lines: state, upload handlers and JSX)
  function closePopup() {
    setFile(null);
    closeUpload();
  }
  // [lines missing]
*/
function closePopup() { return notRecovered("UploadTrades.closePopup"); }

export default UploadTrades;
