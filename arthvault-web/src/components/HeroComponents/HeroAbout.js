import { Link } from "react-router-dom";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import BRAND from "../../config/brand";
import "../../css/HeroPage.css";

// Rebuilt after recovery: the original HeroAbout body was lost. It is routed
// directly from App.js ("/about"), so it provides its own hero page wrapper and
// reuses the shared hero section styles from css/HeroPage.css.
function HeroAbout() {
  return (
    <div className="app__hero__page">
      <div className="app__hero__body">
        <div className="hero__body__help">
          <h1>About {BRAND.NAME}</h1>
          <p>
            {BRAND.NAME} is an investment and portfolio-management platform. It brings your
            holdings, transactions and account details together so you can see where you
            stand without switching between different places.
          </p>
          <p>
            The platform is designed to keep everyday tasks straightforward: reviewing your
            portfolio, keeping your profile and documents up to date, and staying informed
            about activity on your account.
          </p>
          <p>
            If you have questions about your account or how {BRAND.NAME} works, our team is
            here to help
            {BRAND.SUPPORT_EMAIL ? (
              <>
                {" "}at <a href={`mailto:${BRAND.SUPPORT_EMAIL}`}>{BRAND.SUPPORT_EMAIL}</a>
              </>
            ) : null}
            .
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", columnGap: "var(--space-2)", rowGap: "var(--space-1)", marginTop: "var(--space-2)" }}>
            <Link
              to="/access/login"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                padding: "0 var(--space-3)",
                fontWeight: 600,
                color: "#FFFFFF",
                backgroundColor: "var(--primary)",
                border: "1px solid var(--primary)",
                borderRadius: "var(--radius-sm)",
                textDecoration: "none",
              }}
            >
              Login
            </Link>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                padding: "0 var(--space-2)",
                fontWeight: 600,
                color: "var(--primary)",
                textDecoration: "none",
              }}
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
// Surviving helper from the original file; currently unused by the rebuilt UI.
// eslint-disable-next-line no-unused-vars
function AlertMessage(message) {
    Alert({
      TitleText: "Warning",
      Message: message,
      Band: true,
      BandColor: "#E51A4B",
      BoxColor: "#ffffff",
      TextColor: "#000000",
      AutoClose: {
        Active: true,
        Line: true,
        LineColor: "#E51A4B",
        Time: 5,
      },
    });
  }

export default HeroAbout;
