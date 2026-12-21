import React, { useState, useEffect, useRef } from "react";
import Axios from "axios";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Alert } from "../Body/CustomChartComponents/CustomAlert/CustomAlert";
import { SetCookie, DeleteCookie } from "../../exports/CookieManagement";
import { ArrowRight2 } from "../CustomComponents/SwiftIcon/Icons";
import { COLOR_VARS } from "../../exports/ColorVars";
import Pulse from "../Loader/Pulse";
import AccessHeader from "./AccessHeader";

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

const warning_config = {
  Band: true,
  BandColor: "#470985",
  BoxColor: "#ffffff",
  TextColor: "#000000",
  AutoClose: {
    Active: true,
    Line: true,
    LineColor: "#470985",
    Time: 3,
  },
};

function AccessLogin() {
  const [step, setStep] = useState(1);
  const [customerID, setCustomerID] = useState("");
  const [customerPassword, setCustomerPassword] = useState("");
  const [customerIDError, setCustomerIDError] = useState("");
  const [customerPasswordError, setCustomerPasswordError] = useState("");
  const [otp, setOTP] = useState("");
  const [otpError, setOTPError] = useState("");
  const [timer, setTimer] = useState(0);
  const [isAPI, setIsAPI] = useState(false);
  const [login, setLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const navigate = useNavigate();

  // Guards async callbacks / delayed transitions against running after unmount
  const mountedRef = useRef(true);
  const timeoutsRef = useRef([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      timeoutsRef.current.forEach((id) => clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  function later(fn, ms) {
    const id = setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      if (mountedRef.current) {
        fn();
      }
    }, ms);
    timeoutsRef.current.push(id);
  }

  // Resend countdown (same pattern as AccessCustomerToken)
  useEffect(() => {
    const counter = timer > 0 && setInterval(() => setTimer(timer - 1), 1000);
    return () => clearInterval(counter);
  }, [timer]);

  // Start the resend countdown as soon as the OTP screen is shown
  useEffect(() => {
    if (step === 2) {
      setTimer(30);
    }
  }, [step]);

  async function resendOTP() {
    if (timer > 0) {
      return;
    }

    setOTPError("");
    setOTP("");
    // Start the countdown before the request so repeated clicks cannot send several OTPs
    setTimer(30);

    const data = await sendOTP();
    if (!mountedRef.current) {
      return;
    }
    if (!data || data.error) {
      setOTPError("Could not resend OTP. Please try again.");
      setTimer(0);
    }
  }

  async function sendOTP() {
    return new Promise((resolve, reject) => {
      Axios.post(`${REQUEST_BASE_URL}/access/login`, {
        customer_id: customerID,
        customer_password: customerPassword,
      })
        .then((response) => {
          const data = response.data;
          resolve(data);
        })
        .catch((error) => {
          // Show the API's own message for 4xx answers (e.g. 429 too many attempts).
          const body = error && error.response && error.response.data;
          resolve(body && typeof body === "object" ? { error: true, ...body } : false);
        });
    });
  }

  async function validateAccount() {
    if (customerID === "") {
      setCustomerIDError("Please enter customer ID");
      setCustomerPasswordError("");
    } else if (customerPassword === "") {
      setCustomerIDError("");
      setCustomerPasswordError("Please enter password");
    } else {
      setCustomerIDError("");
      setCustomerPasswordError("");

      setLoading(true);
      setLoadingMessage("Sending one time password...");

      const data = await sendOTP();

      if (!mountedRef.current) {
        return;
      }

      if (!data) {
        Alert({
          TitleText: "Warning",
          Message: "Something went wrong!",
          ...warning_config,
        });
        // Also shown inline: the Alert popup body is still a recovery gap.
        setCustomerPasswordError("Something went wrong! Please try again.");
        setLoading(false);
        setLoadingMessage("");
        return;
      }

      if (!data.error) {
        later(() => {
          setCustomerIDError("");
          setCustomerPasswordError("");
          setLoading(false);
          setLoadingMessage("");
          setIsAPI(data.type === "API");
          setStep(2);
        }, 2000);
      } else if (data.first_login) {
        setLoading(false);
        setLoadingMessage("");
        setStep(3);
      } else {
        Alert({
          TitleText: "Warning",
          Message: data.message || "Something went wrong!",
          ...warning_config,
        });
        setCustomerIDError("");
        setCustomerPasswordError(data.message || "Something went wrong!");
        setLoading(false);
        setLoadingMessage("");
      }
    }
  }

  function resetPassword() {
    navigate("/access/reset");
  }

  function validateOTP() {
    if (otp === "") {
      setOTPError("Please enter the correct otp");
    } else {
      setOTPError("");
      setLoading(true);
      setLoadingMessage("Validating your OTP...");

      Axios.post(
        `${REQUEST_BASE_URL}/access/validatecotp`,
        {
          customer_id: customerID,
          otp: otp,
        },
        { withCredentials: true }
      )
        .then((response) => {
          if (!mountedRef.current) {
            return;
          }
          const data = response.data;
          if (!data.error && data.token) {
            const token = data.token;
            const role = data.user_role;
            later(() => {
              setOTPError("");
              SetCookie("token", token);
              if (role) SetCookie("role", role);
              else DeleteCookie("role");
              setLogin(true);
              setLoading(false);
              setLoadingMessage("");
            }, 2000);
          } else {
            setOTPError("Entered otp is invalid");
            setLoading(false);
            setLoadingMessage("");
          }
        })
        .catch((error) => {
          if (!mountedRef.current) {
            return;
          }
          setOTPError("Something went wrong!");
          setLoading(false);
          setLoadingMessage("");
        });
    }
  }

  function mobileKeyUp(e) {
    if (e.key === "Enter") {
      validateAccount();
    }
  }

  function otpKeyUp(e) {
    if (e.key === "Enter") {
      validateOTP();
    }
  }

  function changeAccount() {
    setCustomerPassword("");
    setOTP("");
    setOTPError("");
    setTimer(0);
    setStep(1);
  }

  // Logged-in app lives under /account/* (guarded by Auth, which checks the "token" cookie)
  if (login) {
    return <Navigate to="/account/dashboard" replace />;
  }

  return (
    <div className="user-login">
      <div className="user-login-popup-wrapper">
        {loading ? (
          <>
            <div className="popup-loader">
              <Pulse />
              <p>{loadingMessage}</p>
            </div>
          </>
        ) : (
          <>
            <div className="login-header">
              <AccessHeader header_text="Login" />
            </div>
            {step === 1 && (
              <>
                <div className="login-content">
                  <div className="login-body">
                    <div className="swift-input-box">
                      <p>Customer ID</p>
                      <input
                        className="swift-input"
                        value={customerID}
                        placeholder="Your customer ID"
                        onKeyUp={mobileKeyUp}
                        autoComplete="username"
                        onChange={(e) => {
                          setCustomerID(e.target.value.trim());
                        }}
                      />
                      <p
                        className={
                          customerIDError === ""
                            ? "error-text hide"
                            : "error-text"
                        }
                      >
                        {customerIDError}
                      </p>
                    </div>
                    <div className="swift-input-box">
                      <p>Password</p>
                      <input
                        className="swift-input"
                        type="password"
                        value={customerPassword}
                        placeholder="Your password"
                        onKeyUp={mobileKeyUp}
                        autoComplete="current-password"
                        onChange={(e) => {
                          setCustomerPassword(e.target.value);
                        }}
                      />
                      <p
                        className={
                          customerPasswordError === ""
                            ? "error-text hide"
                            : "error-text"
                        }
                      >
                        {customerPasswordError}
                      </p>
                    </div>
                  </div>
                  <div className="login-footer">
                    <div
                      className="swift-button-icon"
                      onClick={validateAccount}
                    >
                      <div className="button-icon">
                        <ArrowRight2
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      </div>
                      <p>Generate OTP</p>
                    </div>
                  </div>
                </div>
                <div className="footer-line">
                  <p>
                    <Link to="/access/reset">
                      Forgot Customer ID or Password?
                    </Link>
                  </p>
                  <p>
                    Don't have an account?{" "}
                    <Link to="/access/signup">Signup</Link>
                  </p>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="login-content">
                  <div className="login-body">
                    <div className="login-notes">
                      <p className="login-note">
                        {isAPI
                          ? "A one time password has been sent by your broker to your registered mobile number."
                          : "A one time password has been sent to your registered mobile number."}
                      </p>
                    </div>
                    <div className="swift-input-box">
                      <p>Verification OTP</p>
                      <input
                        className="swift-input"
                        value={otp}
                        placeholder="123456"
                        onKeyUp={otpKeyUp}
                        maxLength={6}
                        autoComplete="one-time-code"
                        onChange={(e) => {
                          setOTP(e.target.value.replace(/[^\d]/g, ""));
                        }}
                      />
                      <p
                        className={
                          otpError === "" ? "error-text hide" : "error-text"
                        }
                      >
                        {otpError}
                      </p>
                    </div>
                    {timer === 0 ? (
                      <>
                        <p className="resend-otp-button" onClick={resendOTP}>
                          Resend OTP
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="resend-message">
                          Please wait {timer} seconds to resend
                        </p>
                      </>
                    )}
                  </div>
                  <div className="login-footer">
                    <div className="swift-button-icon" onClick={validateOTP}>
                      <div className="button-icon">
                        <ArrowRight2
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      </div>
                      <p>Submit</p>
                    </div>
                  </div>
                </div>
                <div className="footer-line">
                  <p>
                    Not {customerID}?{" "}
                    <a
                      href="/access/login"
                      onClick={(e) => {
                        e.preventDefault();
                        changeAccount();
                      }}
                    >
                      Use a different account
                    </a>
                  </p>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <div className="login-content">
                  <div className="login-body">
                    <div className="login-notes">
                      <p className="login-note">
                        Welcome! This looks like your first login.
                      </p>
                      <p className="login-note">
                        For your security, please set a new password for your
                        account before logging in. Click on Set Password to
                        continue.
                      </p>
                    </div>
                  </div>
                  <div className="login-footer">
                    <div className="swift-button-icon" onClick={resetPassword}>
                      <div className="button-icon">
                        <ArrowRight2
                          size={20}
                          color={COLOR_VARS["SWIFT_COLOR6"]}
                        />
                      </div>
                      <p>Set Password</p>
                    </div>
                  </div>
                </div>
                <div className="footer-line">
                  <p>
                    Already set your password?{" "}
                    <a
                      href="/access/login"
                      onClick={(e) => {
                        e.preventDefault();
                        changeAccount();
                      }}
                    >
                      Back to login
                    </a>
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AccessLogin;
