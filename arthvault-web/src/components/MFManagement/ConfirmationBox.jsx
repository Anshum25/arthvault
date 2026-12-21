import NotRecovered from "../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
// Default ConfirmationBox component was lost in recovery (gap-mode stub);
// ConfirmationBoxSmart below loads it via require("./ConfirmationBox").default.
function ConfirmationBox({ msg, confirmationType }) { return <NotRecovered name="ConfirmationBox" />; }

function ConfirmationBoxSmart({ confirmMessage, cancelMessage }) {
  // Lazy import to avoid changing your original ConfirmationBox import path
  // If you have the original component available, replace with direct import
  const ConfirmationBox = require("./ConfirmationBox").default || require("./ConfirmationBox");

  // Map to the four states you had earlier
  if (confirmMessage === "CFailed" && !cancelMessage)
    return <ConfirmationBox msg={cancelMessage} confirmationType={"CFail"} />;
  if (confirmMessage === "Failed" && !cancelMessage)
    return <ConfirmationBox msg={cancelMessage} confirmationType={"Fail"} />;
  if (confirmMessage === "CFailed" && cancelMessage)
    return <ConfirmationBox msg={cancelMessage} confirmationType={"CFail"} />;
  if (confirmMessage === "Failed" && cancelMessage)
    return <ConfirmationBox msg={cancelMessage} confirmationType={"Fail"} />;
  if (confirmMessage === "CSuccess")
    return <ConfirmationBox msg={cancelMessage} confirmationType={"CSuccess"} />;
  if (confirmMessage === "Success")
    return <ConfirmationBox msg={cancelMessage} confirmationType={"Success"} />;
  return null;
}

export { ConfirmationBoxSmart };
export default ConfirmationBox;
