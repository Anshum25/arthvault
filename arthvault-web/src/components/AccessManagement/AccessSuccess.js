import BRAND from "../../config/brand";
import { useNavigate } from "react-router-dom";
import AccessHeader from "./AccessHeader";
import { ArrowRight2 } from "../CustomComponents/SwiftIcon/Icons";
import { COLOR_VARS } from "../../exports/ColorVars";

function AccessSuccess() {
  const navigate = useNavigate();

  function NavigateHome() {
    navigate("/");
  }

  return (
    <>
      <div className="user-login">
        <div className="user-login-popup-wrapper">
          <div className="login-header">
            <AccessHeader header_text="SignUp" />
          </div>
          <div className="login-content">
            <div className="login-body">
              <div className="login-notes">
                <p className="login-note">
                  We are trying to get you onboarded as soon as possible.
                </p>
                <p className="login-note">
                  We're currently verifying the details you've provided. This
                  process typically takes 1-2 working days. Once the
                  verification is complete, your account will be activated and
                  you'll be notified accordingly. We appreciate your patience.
                </p>
                <p className="login-note">
                  For anything else, kindly reach out to us on{" "}
                  <span style={{ fontWeight: 700 }}>
                    <a href={`mailto:${BRAND.ACCOUNTS_EMAIL}`}>
                      {BRAND.ACCOUNTS_EMAIL}
                    </a>
                  </span>
                </p>
              </div>
            </div>
            <div className="login-footer">
              <div className="swift-button-icon" onClick={NavigateHome}>
                <div className="button-icon">
                  <ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />
                </div>
                <p>Go Home</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AccessSuccess;
