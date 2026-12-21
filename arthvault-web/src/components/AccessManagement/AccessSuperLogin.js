import React, { useState, useEffect, useRef } from "react";
import Axios from "axios";
import { Navigate } from "react-router-dom";
import { GetCookie, SetCookie, DeleteCookie } from "../../exports/CookieManagement";
import { ArrowRight2 } from "../CustomComponents/SwiftIcon/Icons";
import { COLOR_VARS } from "../../exports/ColorVars";
import Pulse from "../Loader/Pulse";
import AccessHeader from "./AccessHeader";
import AccountRow from "./AccountRow";

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function AccessSuperLogin() {
    const [email, setEmail] = useState('');
    const [otp, setOTP] = useState('');
    const [emailError, setEmailError] = useState('');
    const [otpError, setOTPError] = useState('');
    const [otpSent, setOTPSent] = useState(false);
    const [timer, setTimer] = useState(0);
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [accounts, setAccounts] = useState([]);
    const [login, setLogin] = useState(false);

    // Guards against state updates after unmount (delayed timeouts, late responses)
    const mounted = useRef(true);
    const timeouts = useRef([]);

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            timeouts.current.forEach((id) => clearTimeout(id));
            timeouts.current = [];
        };
    }, []);

    useEffect(() => {
        const counter = timer > 0 && setInterval(() => setTimer(timer - 1), 1000);
        return () => clearInterval(counter);
    }, [timer]);

    function later(fn, ms) {
        const id = setTimeout(() => {
            timeouts.current = timeouts.current.filter((t) => t !== id);
            if (mounted.current) {
                fn();
            }
        }, ms);
        timeouts.current.push(id);
    }

    // On the OTP step the email error line is not rendered, so resend errors go to the OTP line
    function showSendError(message) {
        if (otpSent) {
            setEmailError('');
            setOTPError(message);
        }
        else {
            setEmailError(message);
            setOTPError('');
        }
    }

    function sendOTP() {

        if (timer > 0) {
            return;
        }

        if (email === '') {
            setEmailError('Please enter valid email address');
            setOTPError('');
        }
        else {
            setLoading(true);
            setLoadingMessage('Sending one time password...');

            Axios.post(`${REQUEST_BASE_URL}/access/sendotp?email=${encodeURIComponent(email)}`).then((response) => {
                if (!mounted.current) return;
                const data = response.data || {};
                if (data.status === 'success') {

                    later(() => {
                        setEmailError('');
                        setOTPError('');
                        setLoading(false);
                        setLoadingMessage('');
                        setOTPSent(true);
                        setTimer(30);
                    }, 2000)

                }
                else {

                    showSendError('Account does not exists');
                    setLoading(false);
                    setLoadingMessage('');
                }
            }).catch(() => {
                if (!mounted.current) return;
                showSendError('Something went wrong!');
                setLoading(false);
                setLoadingMessage('');

            });

        }
    }

    function validateOtp() {

        if (otp === '') {
            setEmailError('');
            setOTPError('Please enter otp')
        }
        else {
            setLoading(true);
            setLoadingMessage('Validating one time password...');

            Axios.post(`${REQUEST_BASE_URL}/access/validateotp?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}&type=USER`).then((response) => {
                if (!mounted.current) return;
                const data = response.data || {};
                if (!data.error && data.token) {

                    const token = data.token;
                    later(() => {
                        setEmailError('');
                        setOTPError('');
                        setOTPSent(true);
                        SetCookie('auth_token', token);
                        getAccounts(token);
                    }, 2000)

                }
                else if (!data.error) {
                    setEmailError('');
                    setOTPError('Something went wrong! Please try again later');
                    setLoading(false);
                    setLoadingMessage('');
                }
                else {
                    setEmailError('');
                    setOTPError('Entered otp is invalid');
                    setLoading(false);
                    setLoadingMessage('');
                }
            }).catch(() => {
                if (!mounted.current) return;
                setEmailError('');
                setOTPError('Something went wrong!');
                setLoading(false);
                setLoadingMessage('');
            });
        }
    }

    function getAccounts(token) {

        Axios.get(`${REQUEST_BASE_URL}/access/accounts?auth_token=${encodeURIComponent(token)}`).then((response) => {
            if (!mounted.current) return;
            const data = response.data || {};

            if (data.error) {
                setOTPError('Something went wrong! Please try again later');
                setLoading(false);
                setLoadingMessage('');
            }
            else {
                const accounts = data.data || [];
                if (accounts.length === 1) {
                    getCredentials(accounts[0]['account_code']);
                }
                else if (accounts.length === 0) {
                    setOTPError('No accounts are linked to this email address');
                    setLoading(false);
                    setLoadingMessage('');
                }
                else {
                    setLoadingMessage('Fetching accounts...')
                    later(() => {
                        setAccounts(accounts);
                        setLoading(false);
                        setLoadingMessage('');
                    }, 2000);
                }
            }

        }).catch(() => {
            if (!mounted.current) return;
            // The error object carries the request URL (with the auth token), so it is not logged.
            setOTPError('Something went wrong! Please try again later');
            setLoading(false);
            setLoadingMessage('');
        });
    }

    function getCredentials(account_code) {

        const auth_token = GetCookie('auth_token');
        setLoading(true);
        setLoadingMessage('Logging you in...');
        Axios.get(`${REQUEST_BASE_URL}/access/credentials?auth_token=${encodeURIComponent(auth_token || '')}&account_code=${encodeURIComponent(account_code)}`).then((response) => {
            if (!mounted.current) return;
            const data = response.data || {};
            if (!data.error && data.token) {
                SetCookie('token', data.token);
                if (data.user_role) SetCookie('role', data.user_role);
                else DeleteCookie('role');
                setLoading(false);
                setLogin(true);
            }
            else {
                setOTPError('Unable to login to this account. Please try again later');
                setLoading(false);
                setLoadingMessage('');

            }

        }).catch(() => {
            if (!mounted.current) return;
            setOTPError('Something went wrong! Please try again later');
            setLoading(false);
            setLoadingMessage('');

        });
    }

    function emailKeyUp(e) {
        if (e.key === 'Enter') {
            sendOTP();
        }
    }

    function otpKeyUp(e) {
        if (e.key === 'Enter') {
            validateOtp();
        }
    }

    if (login) {
        return <Navigate to="/account/dashboard" />;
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
                            <AccessHeader header_text={accounts.length > 0 ? "Select Account" : "Superuser Login"} />
                        </div>
                        {accounts.length > 0 ? (
                            <div className="login-content">
                                <div className="login-body">
                                    <div>
                                        {accounts.map((account, index) => (
                                            <AccountRow
                                                key={account.account_code || index}
                                                account={account}
                                                getCredentials={getCredentials}
                                            />
                                        ))}
                                    </div>
                                    <p className={otpError === '' ? 'error-text hide' : 'error-text'}>
                                        {otpError}
                                    </p>
                                </div>
                            </div>
                        ) : !otpSent ? (
                            <div className="login-content">
                                <div className="login-body">
                                    <div className="swift-input-box">
                                        <p>Email Address</p>
                                        <input
                                            className="swift-input"
                                            type="email"
                                            value={email}
                                            placeholder="Enter your email address"
                                            onKeyUp={emailKeyUp}
                                            onChange={(e) => {
                                                setEmail(e.target.value.trim());
                                            }}
                                        />
                                        <p className={emailError === '' ? 'error-text hide' : 'error-text'}>
                                            {emailError}
                                        </p>
                                    </div>
                                </div>
                                <div className="login-footer">
                                    <div className="swift-button-icon" onClick={sendOTP}>
                                        <div className="button-icon">
                                            <ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />
                                        </div>
                                        <p>Generate OTP</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="login-content">
                                <div className="login-body">
                                    <div className="swift-input-box">
                                        <p>Email Address</p>
                                        <input className="swift-input" value={email} disabled />
                                    </div>
                                    <div className="swift-input-box">
                                        <p>Verification OTP</p>
                                        <input
                                            className="swift-input"
                                            value={otp}
                                            placeholder="123456"
                                            onKeyUp={otpKeyUp}
                                            maxLength={6}
                                            onChange={(e) => {
                                                setOTP(e.target.value.replace(/[^\d]/g, ''));
                                            }}
                                        />
                                        <p className={otpError === '' ? 'error-text hide' : 'error-text'}>
                                            {otpError}
                                        </p>
                                    </div>
                                    {timer === 0 ? (
                                        <p
                                            className="resend-otp-button"
                                            onClick={() => {
                                                setOTP('');
                                                setOTPError('');
                                                sendOTP();
                                            }}
                                        >
                                            Resend OTP
                                        </p>
                                    ) : (
                                        <p className="resend-message">
                                            Please wait {timer} seconds to resend
                                        </p>
                                    )}
                                </div>
                                <div className="login-footer">
                                    <div className="swift-button-icon" onClick={validateOtp}>
                                        <div className="button-icon">
                                            <ArrowRight2 size={20} color={COLOR_VARS["SWIFT_COLOR6"]} />
                                        </div>
                                        <p>Submit</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default AccessSuperLogin;
