import { useState, useEffect } from "react";
import { GetCookie } from "../exports/CookieManagement";
import Pulse from "./Loader/Pulse";
import Account from "./Account/Account";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
// The original threshold value was lost in recovery; 30 minutes is a chosen default.
const INACTIVITY_THRESHOLD = Number(process.env.REACT_APP_INACTIVITY_MS) || 30 * 60 * 1000;
let INACTIVITY_TIMER = null;
function MainPage() {
  const account_token = GetCookie("token");
  const [accountInfo, setAccountInfo] = useState(undefined);

  useEffect(() => {

    async function GetAccountInfo() {
      const response = await fetch(
        `${REQUEST_BASE_URL}/getuserinfo?token=${account_token}`
      );
      const data = await response.json();
      setAccountInfo(data);
    }

    GetAccountInfo();
  }, [account_token]);

  useEffect(()=>{
    document.addEventListener("visibilitychange", HandleVisibilityChange);
  },[]);

  function StartInactivityTimer() {
    ResetInactivityTimer();
    document.addEventListener("mousemove", ResetInactivityTimer);
    document.addEventListener("keypress", ResetInactivityTimer);
  }

  function ResetInactivityTimer() {
    clearTimeout(INACTIVITY_TIMER);
    INACTIVITY_TIMER = setTimeout(RefreshPage, INACTIVITY_THRESHOLD);
  }

  function RefreshPage() {
    if (document.hidden) {
      window.location.reload();
    }
  }

  function HandleVisibilityChange() {
    if (!document.hidden) {
      clearTimeout(INACTIVITY_TIMER);
    } else {
      StartInactivityTimer();
    }
  }

  if (accountInfo === undefined) {
    return (
      <div className="app__onboard">
        <Pulse />
      </div>
    );
  }

  return (
    <>
      <div className="app__back__blur"></div>
      <Account account_info={accountInfo} />
    </>
  );
}

export default MainPage;
