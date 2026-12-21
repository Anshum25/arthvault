import NotRecovered from "../NotRecovered/NotRecovered";
import { GetCookie } from "../../exports/CookieManagement";
import ServerRequest from "../../exports/ServerRequest";

function FundsHistory({ historyFlag, setOpenFundsPopup }) { return <NotRecovered name="FundsHistory" />; }

async function GetFundsHistory() {
      const token = GetCookie("token");
      const data = await ServerRequest({
        method: "GET",
        url: `/funds/history?token=${token}`,
      });
      return data;
    }

export default FundsHistory;
