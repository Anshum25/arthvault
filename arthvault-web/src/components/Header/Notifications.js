import NotRecovered from "../NotRecovered/NotRecovered";
import { GetCookie } from "../../exports/CookieManagement";
import moment from "moment";
import { ArrowLeft } from "../CustomComponents/SwiftIcon/Icons";
const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function Notifications({ close }) { return <NotRecovered name="Notifications" />; }

async function GetNotifications() {
    const account_token = GetCookie("token");

    const response = await fetch(
      `${REQUEST_BASE_URL}/clientinfo/notifications?token=${account_token}`
    );
    const data = await response.json();

    if (data.error) {
      return false;
    }

    return data.notifications;
  }

function NotificationRow({ notification, setNotBox }) {
  return (
    <>
      <div
        className="notification-row"
        onClick={() => {
          setNotBox(notification);
        }}
      >
        <span className="subject">{notification.subject}</span>
        <span className="time">
          {moment(notification.time).format("DD-MMM-YYYY HH:mm A")}
        </span>
      </div>
    </>
  );
}

function NotificationBox({ notification, setNotBox }) {
  const { subject, time, body, attachments } = notification;

  return (
    <>
      <div className="notification-box">
        <div
          className="back"
          onClick={() => {
            setNotBox(false);
          }}
        >
          <ArrowLeft size={16} color="#000000" />
          <span>Go Back</span>
        </div>
        <div>
          <p className="subject">{subject}</p>
          <span className="time">
            {moment(time).format("DD MMM YYYY, HH:mm A")}
          </span>
        </div>
        {attachments.length > 0 && (
          <>
            <div className="attachments">
              <p>Attachments</p>
              <div className="attachments-list">
                {attachments.map((a, index) => {
                  return (
                    <a key={index} href={a.link}>
                      <span>{a.name}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </>
        )}
        <div className="body" dangerouslySetInnerHTML={{ __html: body }} />
      </div>
    </>
  );
}

export default Notifications;
